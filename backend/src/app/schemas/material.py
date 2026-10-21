from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

from backend.src.app.models import MaterialType


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class MaterialBase(BaseModel):
	material_type: MaterialType
	color: str = Field(min_length=1, max_length=50)
	cost_per_gram_or_ml: float = Field(ge=0)
	density: float = Field(gt=0)


class MaterialCreate(MaterialBase):
	pass


class MaterialUpdate(BaseModel):
	material_type: Optional[MaterialType] = None
	color: Optional[str] = Field(default=None, min_length=1, max_length=50)
	cost_per_gram_or_ml: Optional[float] = Field(default=None, ge=0)
	density: Optional[float] = Field(default=None, gt=0)


class MaterialRead(ORMBaseSchema, MaterialBase):
	id: int
	vendor_id: int