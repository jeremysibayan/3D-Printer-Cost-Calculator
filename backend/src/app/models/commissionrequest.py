from enum import Enum as PyEnum

from sqlalchemy import (
	Column,
	Enum as SAEnum,
	Float,
	ForeignKey,
	Integer,
	String,
	Text,
)
from sqlalchemy.orm import relationship

from database import Base

from backend.src.app.models.material import MaterialType

def enum_column(enum_class, name):
	"""Create a SQLAlchemy enum column."""
	return SAEnum(
		enum_class,
		name=name,
		native_enum=False,
		validate_strings=True,
		values_callable=lambda enum_cls: [item.value for item in enum_cls],
	)


class CommissionRequest(Base):
	__tablename__ = "commission_requests"

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)
	client_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
	job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False, index=True)
	vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
	item_name = Column(String(150), nullable=False)
	description = Column(Text, nullable=False)
	budget = Column(Float, nullable=False)
	material_type = Column(
		enum_column(MaterialType, "commission_material_type"), nullable=False
	)
	delivery_days = Column(Integer, nullable=False)

	client = relationship(
		"User", foreign_keys=[client_id], back_populates="commission_requests_as_client"
	)
	vendor = relationship(
		"User", foreign_keys=[vendor_id], back_populates="commission_requests_as_vendor"
	)
	job = relationship("Job", back_populates="commission_requests")