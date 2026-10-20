"""
Pydantic schemas for the PrintCost API.

Compatible with Pydantic v2. These schemas use the enums from models.py so
API values stay consistent with the SQLAlchemy models.
"""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

from models import JobStatus, MaterialType, PostType, QueueStatus, UserRole


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


# Users
class UserBase(BaseModel):
	username: str = Field(min_length=1, max_length=50)
	email: str = Field(min_length=3, max_length=255)
	role: UserRole
	business_name: Optional[str] = Field(default=None, max_length=150)
	biography: Optional[str] = None


class UserCreate(UserBase):
	password: str = Field(min_length=8, max_length=128)


class UserUpdate(BaseModel):
	username: Optional[str] = Field(default=None, min_length=1, max_length=50)
	email: Optional[str] = Field(default=None, min_length=3, max_length=255)
	role: Optional[UserRole] = None
	business_name: Optional[str] = Field(default=None, max_length=150)
	biography: Optional[str] = None


class UserRead(ORMBaseSchema):
	id: int
	username: str
	email: str
	role: UserRole
	business_name: Optional[str] = None
	biography: Optional[str] = None
	created_at: datetime


class LoginRequest(BaseModel):
	username_or_email: str = Field(min_length=1)
	password: str = Field(min_length=1)


class LoginResponse(BaseModel):
	access_token: str
	token_type: str = "bearer"
	role: UserRole


# Printers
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


# Materials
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


# Saved configurations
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


# Posts / shop listings
class PostBase(BaseModel):
	post_type: PostType
	title: str = Field(min_length=1, max_length=150)
	description: str = Field(min_length=1)
	material_type: MaterialType
	base_price: float = Field(ge=0)
	category: str = Field(min_length=1, max_length=100)
	estimated_delivery_days: int = Field(ge=0)
	image_url: Optional[HttpUrl] = None


class PostCreate(PostBase):
	pass


class PostUpdate(BaseModel):
	post_type: Optional[PostType] = None
	title: Optional[str] = Field(default=None, min_length=1, max_length=150)
	description: Optional[str] = Field(default=None, min_length=1)
	material_type: Optional[MaterialType] = None
	base_price: Optional[float] = Field(default=None, ge=0)
	category: Optional[str] = Field(default=None, min_length=1, max_length=100)
	estimated_delivery_days: Optional[int] = Field(default=None, ge=0)
	image_url: Optional[HttpUrl] = None


class PostRead(ORMBaseSchema, PostBase):
	id: int
	vendor_id: int


# Jobs / cost analysis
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


# Commission requests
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


# Print queue
class PrintQueueItemBase(BaseModel):
	job_id: int = Field(gt=0)
	queue_status: QueueStatus = QueueStatus.QUEUED
	progress_percentage: int = Field(default=0, ge=0, le=100)
	time_remaining: Optional[float] = Field(default=None, ge=0)
	priority: Optional[int] = 0
	started_at: Optional[datetime] = None
	completed_at: Optional[datetime] = None


class PrintQueueItemCreate(PrintQueueItemBase):
	pass


class PrintQueueItemUpdate(BaseModel):
	queue_status: Optional[QueueStatus] = None
	progress_percentage: Optional[int] = Field(default=None, ge=0, le=100)
	time_remaining: Optional[float] = Field(default=None, ge=0)
	priority: Optional[int] = None
	started_at: Optional[datetime] = None
	completed_at: Optional[datetime] = None


class PrintQueueItemRead(ORMBaseSchema, PrintQueueItemBase):
	id: int
	vendor_id: int
