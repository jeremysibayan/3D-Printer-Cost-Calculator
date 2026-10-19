from typing import Literal

from pydantic import BaseModel

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: Literal["client", "vendor"]

