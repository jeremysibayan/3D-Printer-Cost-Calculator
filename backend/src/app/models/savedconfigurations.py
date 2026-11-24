from enum import Enum as PyEnum

from sqlalchemy import (
	Column,
	DateTime,
	Float,
	ForeignKey,
	Integer,
	String,
	JSON,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class SavedConfiguration(Base):
	__tablename__ = "saved_configurations"

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)
	vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
	printer_id = Column(Integer, ForeignKey("printers.id"), nullable=True, index=True)
	config_name = Column(String(100), nullable=False)
	configuration = Column(JSON, nullable=False)
	# layer_height = Column(Float, nullable=False)
	# infill_percentage = Column(Integer, nullable=False)
	# print_speed = Column(Integer, nullable=False)
	build_cost = Column(Float, nullable=True)
	number_of_times_built = Column(Integer, nullable=False, default=0, server_default="0")
	date_last_used = Column(DateTime(timezone=True), nullable=True)

	vendor = relationship("User", back_populates="saved_configurations")
	printer = relationship("Printer", back_populates="saved_configurations")
	jobs = relationship("Job", back_populates="saved_configuration")