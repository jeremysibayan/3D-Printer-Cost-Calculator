from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class PrinterBase(BaseModel):
	model_name: str = Field(min_length=1, max_length=100)
	power_consumption_watts: float = Field(gt=0)
	nozzle_diameter: float = Field(gt=0)
	max_print_speed: int = Field(gt=0)
	is_active: bool = True


class PrinterCreate(PrinterBase):
	pass


class PrinterUpdate(BaseModel):
	model_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
	power_consumption_watts: Optional[float] = Field(default=None, gt=0)
	nozzle_diameter: Optional[float] = Field(default=None, gt=0)
	max_print_speed: Optional[int] = Field(default=None, gt=0)
	is_active: Optional[bool] = None


class PrinterRead(ORMBaseSchema, PrinterBase):
	id: int
	vendor_id: int