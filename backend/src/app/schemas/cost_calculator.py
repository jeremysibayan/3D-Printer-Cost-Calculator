from typing import Any, Literal

from pydantic import BaseModel, ConfigDict

MaterialType = Literal["PLA", "PETG", "ABS", "TPU", "Resin"]

class PrinterCreate(BaseModel):
    model_name: str
    power_consumption_watts: float
    nozzle_diameter: float
    max_print_speed: int

class PrinterRead(PrinterCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)

class MaterialCreate(BaseModel):
    material_type: MaterialType
    color: str
    cost_per_gram_or_ml: float
    density: float

class MaterialRead(MaterialCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)

class MaterialResponse(BaseModel):
    success: bool
    material: MaterialRead

class JobDetailsCreate(BaseModel):
    printer_id: int | None = None
    material_id: int | None = None
    saved_config_id: int | None = None
    filament_weight_grams: float
    print_time_hours: float

class JobDetailsResponse(BaseModel):
    success: bool
    job_details: dict[str, Any]

class BusinessCreate(BaseModel):
    electricty_rate: float
    labor_hours: float
    labor_rate: float
    target_profit_margin: float

class BusinessRepsonse:
    success: bool
    business: BusinessCreate

class CostCalculatorCreate(BaseModel):
    printer: PrinterCreate
    material: MaterialCreate
    job_details: JobDetailsCreate
    business: BusinessCreate

class CostCalculatorResposne(BaseModel):
    success: bool
    summary_breakdown: dict[str, Any]
    cost_breakdown: dict[str, Any]
    quote_recommendation: dict[str, Any]
    margin_sensitivity: dict[str, Any]