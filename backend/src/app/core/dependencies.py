from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.security import ALGORITHM, SECRET_KEY
from app.database import SessionLocal
from app.models.user import User


# Extract the JWT token from incoming requests.
bearer_scheme = HTTPBearer()


# Provide a database session.
def get_db():
	db = SessionLocal()
	try:
		yield db
	finally:
		db.close()


# Retrieve the currently authenticated user.
def get_current_user(
	credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
	db: Session = Depends(get_db),
) -> User:
	token = credentials.credentials

	credentials_exception = HTTPException(
		status_code=status.HTTP_401_UNAUTHORIZED,
		detail="Could not validate credentials",
		headers={"WWW-Authenticate": "Bearer"},
	)

	try:
		payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
		subject = payload.get("sub")

		if subject is None:
			raise credentials_exception

		user_id = int(subject)
	except (JWTError, ValueError, TypeError):
		raise credentials_exception

	user = db.query(User).filter(User.id == user_id).first()
	if user is None:
		raise credentials_exception

	return user
