from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class SavedConfigurationBase(BaseModel):
	printer_id: int = Field(gt=0)
	config_name: str = Field(min_length=1, max_length=100)
	layer_height: float = Field(gt=0)
	infill_percentage: int = Field(ge=0, le=100)
	print_speed: int = Field(gt=0)
	build_cost: Optional[float] = Field(default=None, ge=0)


class SavedConfigurationCreate(SavedConfigurationBase):
	pass


class SavedConfigurationUpdate(BaseModel):
	printer_id: Optional[int] = Field(default=None, gt=0)
	config_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
	layer_height: Optional[float] = Field(default=None, gt=0)
	infill_percentage: Optional[int] = Field(default=None, ge=0, le=100)
	print_speed: Optional[int] = Field(default=None, gt=0)
	build_cost: Optional[float] = Field(default=None, ge=0)


class SavedConfigurationRead(ORMBaseSchema, SavedConfigurationBase):
	id: int
	vendor_id: int
	number_of_times_built: int
	date_last_used: Optional[datetime] = None