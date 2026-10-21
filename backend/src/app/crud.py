from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.auth import hash_password
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate

def create_user(db: Session, user_in: UserCreate) -> User:
    existing_user = (
        db.query(User)
        .filter(
            or_(
                User.username == user_in.username,
                User.email == str(user_in.email),
            )
        )
        .first()
    )

    if existing_user is not None:
        raise ValueError("Username or email already exists")

    db_user = User(
        username = user_in.username,
        email = str(user_in.email),
        password_hash = hash_password(user_in.password),
        role = user_in.role,
        business_name = user_in.business_name,
        biography = user_in.biography,
    )

    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user

def get_user(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)

def get_users(db: Session) -> list[User]:
    return db.query(User).all()

def update_user(
        db: Session,
        user_id: int,
        user_in: UserUpdate,
) -> User:
    db_user = db.get(User, user_id)

    if db_user is None:
        raise LookupError("User not found")

    update_data = user_in.model_dump(exclude_unset = True)

    for field, value in update_data.items():
        setattr(db_user, field, value)

    db.commit()
    db.refresh(db_user)

    return db_user

def delete_user(db: Session, user_id: int) -> User:
    db_user = db.get(User, user_id)

    if db_user is None:
        raise LookupError("User not found")

    db.delete(db_user)
    db.commit()

    return db_user

    