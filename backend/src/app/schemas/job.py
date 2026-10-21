from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from backend.src.app.models import JobStatus


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class JobBase(BaseModel):
	client_id: Optional[int] = None
	printer_id: int = Field(gt=0)
	material_id: int = Field(gt=0)
	saved_config_id: Optional[int] = None
	filament_weight_grams: float = Field(gt=0)
	print_time_hours: float = Field(gt=0)
	material_cost: float = Field(ge=0)
	electricity_cost: float = Field(ge=0)
	labor_cost: float = Field(ge=0)
	overhead_cost: float = Field(ge=0)
	total_cost: float = Field(ge=0)
	recommended_quote_price: float = Field(ge=0)
	final_quoted_price: float = Field(ge=0)
	status: JobStatus = JobStatus.DRAFT


class JobCreate(JobBase):
	pass


class JobUpdate(BaseModel):
	client_id: Optional[int] = None
	printer_id: Optional[int] = Field(default=None, gt=0)
	material_id: Optional[int] = Field(default=None, gt=0)
	saved_config_id: Optional[int] = None
	filament_weight_grams: Optional[float] = Field(default=None, gt=0)
	print_time_hours: Optional[float] = Field(default=None, gt=0)
	material_cost: Optional[float] = Field(default=None, ge=0)
	electricity_cost: Optional[float] = Field(default=None, ge=0)
	labor_cost: Optional[float] = Field(default=None, ge=0)
	overhead_cost: Optional[float] = Field(default=None, ge=0)
	total_cost: Optional[float] = Field(default=None, ge=0)
	recommended_quote_price: Optional[float] = Field(default=None, ge=0)
	final_quoted_price: Optional[float] = Field(default=None, ge=0)
	status: Optional[JobStatus] = None


class JobRead(ORMBaseSchema, JobBase):
	id: int
	vendor_id: int