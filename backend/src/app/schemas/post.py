from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

from app.models import MaterialType, PostType


class ORMBaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class PostBase(BaseModel):
    post_type: PostType
    title: str = Field(min_length=1, max_length=150)
    description: str = Field(min_length=1)
    material_type: MaterialType
    base_price: float = Field(ge=0)
    category: str = Field(min_length=1, max_length=100)
    estimated_delivery_days: int = Field(ge=0)
    distance: float = Field(default=0, ge=0)
    image_url: Optional[HttpUrl] = None


class PostCreate(PostBase):
    pass


class PostUpdate(BaseModel):
    post_type: Optional[PostType] = None
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=150,
    )
    description: Optional[str] = Field(default=None, min_length=1)
    material_type: Optional[MaterialType] = None
    base_price: Optional[float] = Field(default=None, ge=0)
    category: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100,
    )
    estimated_delivery_days: Optional[int] = Field(default=None, ge=0)
    distance: Optional[float] = Field(default=None, ge=0)
    image_url: Optional[HttpUrl] = None


class PostRead(ORMBaseSchema, PostBase):
    id: int
    vendor_id: int
    account_name: Optional[str] = None