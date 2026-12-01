<<<<<<< HEAD
from pydantic import BaseModel, ConfigDict, Field, model_validator


# Shared user fields
class UserBase(BaseModel):
    username: str = Field(min_length=1, max_length=50)
    email: str = Field(min_length=3, max_length=255)
    role: str = "client"
    business_name: str | None = Field(default=None, max_length=150)
    biography: str | None = None


# Information required when registering
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


# Information required when logging in
class UserLogin(BaseModel):
    username: str | None = None
    email: str | None = None
    password: str

    @model_validator(mode="after")
    def validate_identifier(self):
        if not self.username and not self.email:
            raise ValueError("Username or email is required.")
        return self


# Information returned by the API
class UserRead(UserBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


# Information allowed when updating a profile
class UserUpdate(BaseModel):
    username: str | None = Field(default=None, min_length=1, max_length=50)
    email: str | None = Field(default=None, min_length=3, max_length=255)
    business_name: str | None = Field(default=None, max_length=150)
    biography: str | None = None

=======
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models import UserRole


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class UserBase(BaseModel):
	username: str = Field(min_length=1, max_length=50)
	email: str = Field(min_length=3, max_length=255)
	role: UserRole
	business_name: Optional[str] = Field(default=None, max_length=150)
	biography: Optional[str] = None


class UserCreate(UserBase):
	password: str = Field(min_length=8, max_length=128)


class UserUpdate(BaseModel):
	username: Optional[str] = Field(default=None, min_length=1, max_length=50)
	email: Optional[str] = Field(default=None, min_length=3, max_length=255)
	role: Optional[UserRole] = None
	business_name: Optional[str] = Field(default=None, max_length=150)
	biography: Optional[str] = None


class UserRead(ORMBaseSchema):
	id: int
	username: str
	email: str
	role: UserRole
	business_name: Optional[str] = None
	biography: Optional[str] = None
	created_at: datetime


class LoginRequest(BaseModel):
	username_or_email: str = Field(min_length=1)
	password: str = Field(min_length=1)


class LoginResponse(BaseModel):
	access_token: str
	token_type: str = "bearer"
	role: UserRole
>>>>>>> 817c57077891c8cf4ac656ff7e0c1200b6937ed6
