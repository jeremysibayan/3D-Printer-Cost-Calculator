from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.auth import (
    create_access_token,
    hash_password,
    verify_password,
)

from app.models.user import User
from app.schemas.token import Token
from app.schemas.user import UserCreate, UserUpdate, LoginRequest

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
    token = create_access_token(
        user_id = user.id,
        role = user.role,
    )

    return Token(
        access_token = token,
        token_type = "bearer",
        role = user.role,
    )

def update_user(
    db: Session,
    user_id: int,
    user_in: UserUpdate,
) -> User:
    user = db.get(User, user_id)

    if user is None:
        raise LookupError("User not found")

    update_data = user_in.model__dump(exclude_unset = True)

    for field, value in update_data.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)

    return user

def delete_user(db: Session, user_id: int) -> None:
    user = db.get(User, user_id)

    if user is None:
        raise LookupError("User not found")

    db.delete(user)
    db.commit()