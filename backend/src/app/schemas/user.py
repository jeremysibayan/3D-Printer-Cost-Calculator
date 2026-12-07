from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models import UserRole


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class AddressBase(BaseModel):
	street: str = Field(min_length=1, max_length=255)
	city: str = Field(min_length=1, max_length=100)
	state: str = Field(min_length=1, max_length=100)
	zip_code: str = Field(min_length=1, max_length=20)
	country: str = Field(default="US", min_length=1, max_length=100)
	latitude: Optional[float] = Field(default=None, ge=-90, le=90)
	longitude: Optional[float] = Field(default=None, ge=-180, le=180)

class AddressCreate(AddressBase):
	pass

class AddressRead(ORMBaseSchema, AddressBase):
	id: int
	latitude: Optional[float] = None
	longitude: Optional[float] = None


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
	address: Optional[AddressCreate] = None


class UserRead(ORMBaseSchema):
	id: int
	username: str
	email: str
	role: UserRole
	business_name: Optional[str] = None
	biography: Optional[str] = None
	profile_image_url: Optional[str] = None
	address: Optional[AddressRead] = None
	created_at: datetime

class LoginRequest(BaseModel):
	username_or_email: str = Field(min_length=1)
	password: str = Field(min_length=1)


class LoginResponse(BaseModel):
	access_token: str
	token_type: str = "bearer"
	role: UserRole