from datetime import datetime, timedelta, timezone
import os
import jwt
from pwdlib import PasswordHash

# Process: (i) Plain Password -> (ii) Hashed Password
#          (iii) Hashed Password savedinto DB
#          (iv) Submitted Password -> (v) Verify Password
#          (vi) If match, JWT access token created

SECRET_KEY = os.getenv(
    "JWT_SECRET_KEY",
    "development-only-secret-key-change-later",
)

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

password_hash = PasswordHash.recommended()

def hash_password(password: str) -> str:
    """Plain password to password hash"""
    return password_hash.hash(password)

def verify_password(password: str, stored_hash: str) -> bool:
    """Check submitted password with stored hash"""
    return password_hash.verify(password, stored_hash)

def create_access_token(
        user_id: int,
        role: str,
) -> str:
    """Create a JWT for authenticated user"""
    expiration_time = datetime.now(timezone.utc) + timedelta(
        minutes = ACCESS_TOKEN_EXPIRE_MINUTES
    )

    token_data = {
        "sub": str(user_id),
        "role": role,
        "exp": expiration_time,
    }

    return jwt.encode(
        token_data,
        SECRET_KEY,
        algorithm = ALGORITHM,
    )

def decode_access_token(token: str) -> dict | None:
    """Decode a JWT and return its data or None if invalid"""
    try:
        return jwt.decode(
            token,
            SECRET_KEY,
            algorithms = [ALGORITHM],
        )
    except jwt.InvalidTokenError:
        return None