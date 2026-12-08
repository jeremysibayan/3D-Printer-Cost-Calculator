from datetime import datetime
from typing import Optional

from pydantic import (
	BaseModel,
	ConfigDict,
	Field,
	field_validator,
	model_validator,
)

from app.models import QueueStatus


class ORMBaseItemSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class PrintQueueItemBase(BaseModel):
	job_id: Optional[int] = Field(
		default=None,
		gt=0,
	)

	commission_request_id: Optional[int] = Field(
		default=None,
		gt=0,
	)

	queue_status: QueueStatus = QueueStatus.QUEUED

	progress_percentage: int = Field(
		default=0,
		ge=0,
		le=100,
	)

	time_remaining: Optional[float] = Field(
		default=None,
		ge=0,
	)
	
	total_hours: Optional[float] = Field(
		default=None,
		gt=0,
	)

	priority: int = Field(
		default=0,
		ge=0,
	)

	started_at: Optional[datetime] = None
	completed_at: Optional[datetime] = None

	@model_validator(mode="after")
	def require_job_or_request(self):
		if not self.job_id and not self.commission_request_id:
			raise ValueError(
				"A job ID or commission request ID is required"
			)

		return self


class PrintQueueItemCreate(PrintQueueItemBase):
	pass


class PrintQueueItemUpdate(BaseModel):
	queue_status: Optional[QueueStatus] = None

	progress_percentage: Optional[int] = Field(
		default=None,
		ge=0,
		le=100,
	)

	time_remaining: Optional[float] = Field(
		default=None,
		ge=0,
	)
	
	total_hours: Optional[float] = Field(
		default=None,
		gt=0,
	)

	priority: Optional[int] = Field(
		default=None,
		ge=0,
	)

	started_at: Optional[datetime] = None
	completed_at: Optional[datetime] = None

	@field_validator(
		"queue_status",
		"progress_percentage",
		"priority",
	)
	@classmethod
	def reject_none_for_required_fields(cls, value):
		if value is None:
			raise ValueError(
				"This field cannot be set to null"
			)

		return value


class PrintQueueItemRead(
	ORMBaseItemSchema,
	PrintQueueItemBase,
):
	id: int
	vendor_id: int
	created_at: datetime

	listing_name: Optional[str] = None
	shop_name: Optional[str] = None
	client_name: Optional[str] = None