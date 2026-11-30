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

