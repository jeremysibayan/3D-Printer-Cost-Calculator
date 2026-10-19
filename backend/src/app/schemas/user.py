from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr

UserRole = Literal["client", "vendor"]

# Accepts info to register a new user
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: UserRole
    business_name: str | None = None
    biography: str | None = None

# Accepts login credentials
class UserLogin(BaseModel):
    username_or_email: str
    password: str

# What the API will return when a user is created or fetched
class UserRead(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: UserRole
    business_name: str | None = None
    biography: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Allows user to update account info
class UserUpdate(BaseModel):
    username: str | None = None
    email: EmailStr | None = None
    business_name: str | None = None
    biography: str | None = None