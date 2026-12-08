from enum import Enum as PyEnum

from sqlalchemy import (
	Column,
	DateTime,
	Enum as SAEnum,
	Float,
	ForeignKey,
	Integer,
	UniqueConstraint,
	func,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


def enum_column(enum_class, name):
	"""Create a SQLAlchemy enum column."""
	return SAEnum(
		enum_class,
		name=name,
		native_enum=False,
		validate_strings=True,
		values_callable=lambda enum_cls: [item.value for item in enum_cls],
	)


class QueueStatus(str, PyEnum):
	QUEUED = "Queued"
	PRINTING = "Printing"
	DONE = "Done"
	FAILED = "Failed"


class PrintQueueItem(Base):
	__tablename__ = "print_queue_items"

	__table_args__ = (
		UniqueConstraint(
			"job_id",
			name="uq_print_queue_items_job_id",
		),
		UniqueConstraint(
			"commission_request_id",
			name="uq_print_queue_items_request_id",
		),
	)

	id = Column(
		Integer,
		primary_key=True,
		index=True,
		autoincrement=True,
	)

	job_id = Column(
		Integer,
		ForeignKey("jobs.id"),
		nullable=True,
		index=True,
	)

	vendor_id = Column(
		Integer,
		ForeignKey("users.id"),
		nullable=False,
		index=True,
	)

	commission_request_id = Column(
		Integer,
		ForeignKey("commission_requests.id"),
		nullable=True,
		index=True,
	)

	queue_status = Column(
		enum_column(QueueStatus, "queue_status"),
		nullable=False,
		default=QueueStatus.QUEUED,
	)

	progress_percentage = Column(
		Integer,
		nullable=False,
		default=0,
		server_default="0",
	)

	time_remaining = Column(Float, nullable=True)
	total_hours = Column(Float, nullable=True)

	priority = Column(
		Integer,
		nullable=False,
		default=0,
		server_default="0",
	)

	started_at = Column(DateTime(timezone=True), nullable=True)
	completed_at = Column(DateTime(timezone=True), nullable=True)

	created_at = Column(
		DateTime(timezone=True),
		nullable=False,
		server_default=func.now(),
	)

	job = relationship(
		"Job",
		back_populates="print_queue_item",
	)

	commission_request = relationship(
		"CommissionRequest",
	)

	vendor = relationship(
		"User",
		back_populates="queue_items",
	)

	@property
	def listing_name(self):
		if self.commission_request and self.commission_request.listing:
			return self.commission_request.listing.title

		return None

	@property
	def shop_name(self):
		if self.vendor:
			return self.vendor.business_name or self.vendor.username

		return None

	@property
	def client_name(self):
		if self.commission_request and self.commission_request.client:
			return self.commission_request.client.username

		return None