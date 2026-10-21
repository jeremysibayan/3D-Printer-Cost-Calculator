from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models import QueueStatus


class ORMBaseSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)


class PrintQueueBase(BaseModel):
	job_id: int = Field(gt=0)
	queue_status: QueueStatus = QueueStatus.QUEUED
	progress_percentage: int = Field(default=0, ge=0, le=100)
	time_remaining: Optional[float] = Field(default=None, ge=0)
	priority: Optional[int] = 0
	started_at: Optional[datetime] = None
	completed_at: Optional[datetime] = None


class PrintQueueCreate(PrintQueueBase):
	pass


class PrintQueueUpdate(BaseModel):
	queue_status: Optional[QueueStatus] = None
	progress_percentage: Optional[int] = Field(default=None, ge=0, le=100)
	time_remaining: Optional[float] = Field(default=None, ge=0)
	priority: Optional[int] = None
	started_at: Optional[datetime] = None
	completed_at: Optional[datetime] = None


class PrintQueueRead(ORMBaseSchema, PrintQueueBase):
	id: int
	vendor_id: int
