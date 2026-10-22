from enum import Enum as PyEnum

from sqlalchemy import (
	Boolean,
	Column,
	Float,
	ForeignKey,
	Integer,
	String,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class Printer(Base):
	__tablename__ = "printers"

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)
	vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
	model_name = Column(String(100), nullable=False)
	power_consumption_watts = Column(Float, nullable=False)
	nozzle_diameter = Column(Float, nullable=False)
	max_print_speed = Column(Integer, nullable=False)
	is_active = Column(Boolean, nullable=False, default=True, server_default="1")

	vendor = relationship("User", back_populates="printers")
	saved_configurations = relationship("SavedConfiguration", back_populates="printer")
	jobs = relationship("Job", back_populates="printer")