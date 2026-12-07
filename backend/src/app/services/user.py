from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.auth import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
)

from app.models.user import Address, User
from app.schemas.token import Token
from app.schemas.user import UserCreate, UserUpdate, LoginRequest

from app.services.geocoding import geocode_address

def create_user(db: Session, user_in: UserCreate) -> User:
    existing_user = (
        db.query(User)
        .filter(
            or_(
                User.username == user_in.username,
                User.email == user_in.email,
            )
        )
        .first()
    )

    if existing_user is not None:
        raise ValueError("Username or email already exists")

    new_user = User(
        username = user_in.username,
        email = str(user_in.email),
        password_hash = hash_password(user_in.password),
        role = user_in.role,
        business_name = user_in.business_name,
        biography = user_in.biography,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

def authenticate_user(
    db: Session,
    login_data: LoginRequest,
) -> User | None:
    user = (
        db.query(User)
        .filter(
            or_(
                User.username == login_data.username_or_email,
                User.email == login_data.username_or_email,
            )
        )
        .first()
    )

    if user is None:
        return None

    if not verify_password(login_data.password, user.password_hash):
        return None

    return user

def issue_access_token(user: User) -> Token:
    role = getattr(user.role, "value", user.role)

    access_token = create_access_token(
        user_id=user.id,
        role=role,
    )

    refresh_token = create_refresh_token(
        user_id=user.id,
        role=role,
    )

    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        role=role,
    )

def _geocode_address(address_data: dict) -> tuple[float | None, float | None]:
    if address_data.get("latitude") is not None and address_data.get("longitude") is not None:
        return float(address_data["latitude"]), float(address_data["longitude"])
    
    # Attempt to geocode the address if latitude and longitude are not provided
    lat, lon = geocode_address(
        street=address_data.get("street", ""),
        city=address_data.get("city", ""),
        state=address_data.get("state", ""),
        zip_code=address_data.get("zip_code", ""),
        country=address_data.get("country", "US"),
    )
    return lat, lon



ADDRESS_FIELDS = ("street", "city", "state", "zip_code", "country")

def update_user(
    db: Session,
    user_id: int,
    user_in: UserUpdate,
) -> User:
    user = db.get(User, user_id)

    if user is None:
        raise LookupError("User not found")

    update_data = user_in.model_dump(exclude_unset=True)
    address_data = update_data.pop("address", ...)

    for field, value in update_data.items():
        setattr(user, field, value)

    if address_data is not ...:
        if address_data is None:
            user.address = None
        else:
            existing = user.address

            # Merge incoming fields with existing address so partial updates geocode properly
            merged_address = {
                "street": address_data.get(
                    "street", existing.street if existing else ""
                ),
                "city": address_data.get(
                    "city", existing.city if existing else ""
                ),
                "state": address_data.get(
                    "state", existing.state if existing else ""
                ),
                "zip_code": address_data.get(
                    "zip_code", existing.zip_code if existing else ""
                ),
                "country": address_data.get(
                    "country",
                    existing.country if existing and existing.country else "US",
                ),
            }

            address_changed = (
                existing is None
                or any(
                    merged_address[k] != getattr(existing, k, None)
                    for k in ADDRESS_FIELDS
                )
            )
            missing_coords = (
                existing is None
                or existing.latitude is None
                or existing.longitude is None
            )

            # Explicit coordinates in payload win; otherwise geocode when needed
            has_explicit_coords = (
                address_data.get("latitude") is not None
                and address_data.get("longitude") is not None
            )

            if has_explicit_coords:
                lat = float(address_data["latitude"])
                lon = float(address_data["longitude"])
            elif address_changed or missing_coords:
                lat, lon = geocode_address(
                    street=merged_address["street"],
                    city=merged_address["city"],
                    state=merged_address["state"],
                    zip_code=merged_address["zip_code"],
                    country=merged_address["country"],
                )
            else:
                lat, lon = existing.latitude, existing.longitude

            final_address_values = {
                **merged_address,
                "latitude": lat,
                "longitude": lon,
            }

            if existing is None:
                user.address = Address(**final_address_values)
            else:
                for addr_field, addr_value in final_address_values.items():
                    setattr(existing, addr_field, addr_value)

    db.commit()
    db.refresh(user)

    return user

def delete_user(db: Session, user_id: int) -> None:
    user = db.get(User, user_id)

    if user is None:
        raise LookupError("User not found")

    db.delete(user)
    db.commit()