from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from backend.src.app.models import MaterialType


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class CommissionRequestBase(BaseModel):
	job_id: int = Field(gt=0)
	item_name: str = Field(min_length=1, max_length=150)
	description: str = Field(min_length=1)
	budget: float = Field(ge=0)
	material_type: MaterialType
	delivery_days: int = Field(ge=0)


class CommissionRequestCreate(CommissionRequestBase):
	pass


class CommissionRequestUpdate(BaseModel):
	job_id: Optional[int] = Field(default=None, gt=0)
	item_name: Optional[str] = Field(default=None, min_length=1, max_length=150)
	description: Optional[str] = Field(default=None, min_length=1)
	budget: Optional[float] = Field(default=None, ge=0)
	material_type: Optional[MaterialType] = None
	delivery_days: Optional[int] = Field(default=None, ge=0)


class CommissionRequestRead(ORMBaseSchema, CommissionRequestBase):
	id: int
	client_id: int
	vendor_id: int