from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# class ORMBaseSchema(BaseModel):
# 	model_config = ConfigDict(from_attributes=True)


# class SavedConfigurationBase(BaseModel):
# 	printer_id: int = Field(gt=0)
# 	config_name: str = Field(min_length=1, max_length=100)
# 	layer_height: float = Field(gt=0)
# 	infill_percentage: int = Field(ge=0, le=100)
# 	print_speed: int = Field(gt=0)
# 	build_cost: Optional[float] = Field(default=None, ge=0)


# class SavedConfigurationCreate(SavedConfigurationBase):
# 	pass


# class SavedConfigurationUpdate(BaseModel):
# 	printer_id: Optional[int] = Field(default=None, gt=0)
# 	config_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
# 	layer_height: Optional[float] = Field(default=None, gt=0)
# 	infill_percentage: Optional[int] = Field(default=None, ge=0, le=100)
# 	print_speed: Optional[int] = Field(default=None, gt=0)
# 	build_cost: Optional[float] = Field(default=None, ge=0)


# class SavedConfigurationRead(ORMBaseSchema, SavedConfigurationBase):
# 	id: int
# 	vendor_id: int
# 	number_of_times_built: int
# 	date_last_used: Optional[datetime] = None

class PrinterSettings(BaseModel):
    model_name: str
    power_consumption_watts: float = Field(gt=0)
    number_of_printers: int = Field(gt=0)
    overhead_rate: float = Field(ge=0)

class MaterialSettings(BaseModel):
    material_type: str
    cost_per_gram_or_ml: float = Field(gt=0)
    estimated_weight_grams: float = Field(gt=0)

class JobDetailsSettings(BaseModel):
    desired_strength: str
    infill_percentage: int = Field(ge=0, le=100)
    estimated_print_time_hours: float = Field(gt=0)
    support_material_grams: float = Field(ge=0)
    copy_quantity: int = Field(gt=0)

class BusinessSettings(BaseModel):
    electricity_rate: float = Field(ge=0)
    labor_hours: float = Field(ge=0)
    labor_rate: float = Field(ge=0)
    target_profit_margin: float = Field(ge=0)

class CalculatorConfiguration(BaseModel):
    printer: PrinterSettings
    material: MaterialSettings
    job_details: JobDetailsSettings
    business: BusinessSettings

class SavedConfigurationCreate(BaseModel):
	config_name: str = Field(min_length=1, max_length=100)
	configuration: CalculatorConfiguration
	build_cost: Optional[float] = Field(default=None, ge=0)


class SavedConfigurationUpdate(BaseModel):
	config_name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100,
	)
	configuration: Optional[CalculatorConfiguration] = None
	build_cost: Optional[float] = Field(default=None, ge = 0)


class SavedConfigurationRead(SavedConfigurationCreate):
	model_config = ConfigDict(from_attributes=True)
	id: int
	vendor_id: int
	number_of_times_built: int
	date_last_used: Optional[datetime] = None