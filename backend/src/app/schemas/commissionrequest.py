from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models import (
    CommissionRequestStatus,
    MaterialType,
)


class ORMBaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class CommissionRequestCreate(BaseModel):
    listing_id: int = Field(gt=0)
    item_name: str = Field(min_length=1, max_length=150)
    description: str = Field(min_length=1)
    budget: float = Field(ge=0)
    material_type: MaterialType
    delivery_days: int = Field(ge=0)


class CommissionQuote(BaseModel):
    quoted_price: float = Field(gt=0)
    vendor_message: Optional[str] = None


class CommissionDecision(BaseModel):
    action: str
    client_message: Optional[str] = None


class CommissionRequestRead(ORMBaseSchema):
    id: int
    listing_id: int
    client_id: int
    vendor_id: int
    item_name: str
    description: str
    budget: float
    material_type: MaterialType
    delivery_days: int
    status: CommissionRequestStatus
    quoted_price: Optional[float] = None
    vendor_message: Optional[str] = None
    created_at: datetime
    client_message: Optional[str] = None