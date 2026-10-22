from enum import Enum as PyEnum

from sqlalchemy import (
	Column,
	Enum as SAEnum,
	Float,
	ForeignKey,
	Integer,
	String,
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


class MaterialType(str, PyEnum):
	PLA = "PLA"
	PETG = "PETG"
	ABS = "ABS"
	TPU = "TPU"
	RESIN = "Resin"


class Material(Base):
	__tablename__ = "materials"

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)
	vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
	material_type = Column(enum_column(MaterialType, "material_type"), nullable=False)
	color = Column(String(50), nullable=False)
	cost_per_gram_or_ml = Column(Float, nullable=False)
	density = Column(Float, nullable=False)

	vendor = relationship("User", back_populates="materials")
	jobs = relationship("Job", back_populates="material")