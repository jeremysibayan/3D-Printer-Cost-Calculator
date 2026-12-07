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
REFRESH_TOKEN_EXPIRE_DAYS = 30

password_hash = PasswordHash.recommended()

def hash_password(password: str) -> str:
    """Plain password to password hash"""
    return password_hash.hash(password)

def verify_password(password: str, stored_hash: str) -> bool:
    """Check submitted password with stored hash"""
    return password_hash.verify(password, stored_hash)

def _create_token(
        user_id: int,
        role: str,
        token_type: str,
        expiration: timedelta
) -> str:
    """Create a JWT for authenticated user"""
    expiration_time = datetime.now(timezone.utc) + expiration

    token_data = {
        "sub": str(user_id),
        "role": role,
        "type": token_type,
        "exp": expiration_time,
    }

    return jwt.encode(
        token_data,
        SECRET_KEY,
        algorithm = ALGORITHM,
    )

def create_access_token(user_id: int, role: str) -> str:
    """Create a short-lived access token for API requests"""
    return _create_token(
        user_id=user_id,
        role=role,
        token_type="access",
        expiration=timedelta(minutes = ACCESS_TOKEN_EXPIRE_MINUTES),
    )

def create_refresh_token(user_id: int, role: str) -> str:
    """Create a long-lived refresh token"""
    return _create_token(
        user_id=user_id,
        role=role,
        token_type="refresh",
        expiration=timedelta(days = REFRESH_TOKEN_EXPIRE_DAYS),
    )

def _decode_token(token: str, expected_type: str) -> dict | None:
    try:
        token_data = jwt.decode(
            token,
            SECRET_KEY,
            algorithms = [ALGORITHM],
        )

        if token_data.get("type") != expected_type:
            return None
        return token_data

    except jwt.InvalidTokenError:
        return None

def decode_access_token(token: str) -> dict | None:
    """Decode a JWT and return its data or None if invalid"""
    return _decode_token(token, "access")

def decode_refresh_token(token: str) -> dict | None:
    """Decode a JWT and return its data or None if invalid"""
    return _decode_token(token, "refresh")