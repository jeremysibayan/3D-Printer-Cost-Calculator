from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models import MaterialType


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class MaterialBase(BaseModel):
	material_type: MaterialType
	cost_per_gram_or_ml: float = Field(ge=0)


class MaterialCreate(MaterialBase):
	pass


class MaterialUpdate(BaseModel):
	material_type: Optional[MaterialType] = None
	cost_per_gram_or_ml: Optional[float] = Field(default=None, ge=0)


class MaterialRead(ORMBaseSchema, MaterialBase):
	id: int
	vendor_id: int