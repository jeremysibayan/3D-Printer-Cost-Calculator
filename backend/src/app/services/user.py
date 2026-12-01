<<<<<<< HEAD
from sqlalchemy.orm import Session

from app.core.security import (
	create_access_token,
	hash_password,
	verify_password,
)
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserUpdate


# Register a new user.
def create_user(db: Session, user_in: UserCreate) -> User:
	existing_user = db.query(User).filter(
		(User.username == user_in.username)
		| (User.email == user_in.email)
	).first()

	if existing_user:
		raise ValueError("Username or email already exists.")

	user_data = user_in.model_dump(exclude={"password"})
	new_user = User(
		**user_data,
		hashed_password=hash_password(user_in.password),
	)

	try:
		db.add(new_user)
		db.commit()
		db.refresh(new_user)
	except Exception:
		db.rollback()
		raise

	return new_user


# Authenticate an existing user.
def authenticate_user(db: Session, login_data: UserLogin) -> User | None:
	if login_data.username:
		user = db.query(User).filter(
			User.username == login_data.username
		).first()
	else:
		user = db.query(User).filter(
			User.email == login_data.email
		).first()

	if user is None or not verify_password(
		login_data.password,
		user.hashed_password,
	):
		return None

	return user


# Generate an access token for an authenticated user.
def issue_access_token(user: User) -> dict:
	access_token = create_access_token(data={"sub": str(user.id)})

	return {
		"access_token": access_token,
		"token_type": "bearer",
		"role": user.role,
	}


# Update an existing user's profile.
def update_user(db: Session, user_id: int, user_in: UserUpdate) -> User:
	user = db.query(User).filter(User.id == user_id).first()

	if user is None:
		raise LookupError("User not found.")

	update_data = user_in.model_dump(exclude_unset=True)

	for field in ("username", "email"):
		value = update_data.get(field)

		if value is not None:
			duplicate = db.query(User).filter(
				getattr(User, field) == value,
				User.id != user_id,
			).first()

			if duplicate:
				raise ValueError(f"{field} already exists.")

	for field, value in update_data.items():
		setattr(user, field, value)

	try:
		db.commit()
		db.refresh(user)
	except Exception:
		db.rollback()
		raise

	return user


# Delete an existing user's account.
def delete_user(db: Session, user_id: int) -> None:
	user = db.query(User).filter(User.id == user_id).first()

	if user is None:
		raise LookupError("User not found.")

	try:
		db.delete(user)
		db.commit()
	except Exception:
		db.rollback()
		raise
=======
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

    update_data = user_in.model_dump(exclude_unset = True)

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
>>>>>>> 817c57077891c8cf4ac656ff7e0c1200b6937ed6
