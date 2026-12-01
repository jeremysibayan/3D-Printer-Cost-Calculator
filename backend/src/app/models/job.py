from enum import Enum as PyEnum

from sqlalchemy import (
	Column,
	Enum as SAEnum,
	Float,
	ForeignKey,
	Integer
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


class JobStatus(str, PyEnum):
	DRAFT = "Draft"
	QUOTE_SENT = "Quote Sent"
	APPROVED = "Approved"
	REJECTED = "Rejected"


class Job(Base):
	__tablename__ = "jobs"

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)
	client_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
	vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
	printer_id = Column(Integer, ForeignKey("printers.id"), nullable=False, index=True)
	material_id = Column(Integer, ForeignKey("materials.id"), nullable=False, index=True)
	saved_config_id = Column(
		Integer, ForeignKey("saved_configurations.id"), nullable=True, index=True
	)
	filament_weight_grams = Column(Float, nullable=False)
	print_time_hours = Column(Float, nullable=False)
	material_cost = Column(Float, nullable=False)
	electricity_cost = Column(Float, nullable=False)
	labor_cost = Column(Float, nullable=False)
	overhead_cost = Column(Float, nullable=False)
	total_cost = Column(Float, nullable=False)
	recommended_quote_price = Column(Float, nullable=False)
	final_quoted_price = Column(Float, nullable=False)
	status = Column(
		enum_column(JobStatus, "job_status"), nullable=False, default=JobStatus.DRAFT
	)

	client = relationship("User", foreign_keys=[client_id], back_populates="client_jobs")
	vendor = relationship("User", foreign_keys=[vendor_id], back_populates="vendor_jobs")
	printer = relationship("Printer", back_populates="jobs")
	material = relationship("Material", back_populates="jobs")
	saved_configuration = relationship("SavedConfiguration", back_populates="jobs")
	print_queue_item = relationship(
		"PrintQueueItem", back_populates="job", uselist=False
	)
	commission_requests = relationship("CommissionRequest", back_populates="job")