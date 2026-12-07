from typing import Literal

from pydantic import BaseModel

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    role: Literal["client", "vendor"]

class RefreshTokenRequest(BaseModel):
    refresh_token: str