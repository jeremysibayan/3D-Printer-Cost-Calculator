from typing import Any

from pydantic import BaseModel, Field

from app.models.material import MaterialType


class PrinterCalculation(BaseModel):
    model_name: str
    power_consumption_watts: float = Field(gt=0)
    number_of_printers: int = Field(default=1, gt=0)
    overhead_rate: float = Field(default=0, ge=0, le=100)

class MaterialCalculation(BaseModel):
    material_type: MaterialType
    cost_per_gram_or_ml: float = Field(ge=0)
    estimated_weight_grams: float = Field(gt=0)

class JobDetailsCreate(BaseModel):
    desired_strength: str = "standard"
    infill_percentage: int = Field(default=20, ge=0, le=100)
    estimated_print_time_hours: float = Field(gt=0)
    support_material_grams: float = Field(default=0, ge=0)
    copy_quantity: int = Field(default=1, gt=0)

class BusinessCreate(BaseModel):
    electricity_rate: float = Field(ge=0)
    labor_hours: float = Field(ge=0)
    labor_rate: float = Field(ge=0)
    target_profit_margin: float = Field(ge=0, le=100)

class CostCalculatorCreate(BaseModel):
    printer: PrinterCalculation
    material: MaterialCalculation
    job_details: JobDetailsCreate
    business: BusinessCreate

class CostCalculatorResponse(BaseModel):
    success: bool
    summary_breakdown: dict[str, Any]
    cost_breakdown: dict[str, Any]
    quote_recommendation: dict[str, Any]
    margin_sensitivity: dict[str, Any]

class PrinterResponse(BaseModel):
    success: bool
    printer: PrinterCalculation

class MaterialResponse(BaseModel):
    success: bool
    material: MaterialCalculation

class JobDetailsResponse(BaseModel):
    success: bool
    job_details: JobDetailsCreate

class BusinessResponse(BaseModel):
    success: bool
    business: BusinessCreate