from enum import Enum as PyEnum

from sqlalchemy import (
	Column,
	DateTime,
	Enum as SAEnum,
	Float,
	ForeignKey,
	Integer,
	String,
	Text,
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


class UserRole(str, PyEnum):
	CLIENT = "client"
	VENDOR = "vendor"

class Address(Base):
	__tablename__ = "addresses"

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)
	street = Column(String(255), nullable=False)
	city = Column(String(100), nullable=False)
	state = Column(String(100), nullable=False)
	zip_code = Column(String(20), nullable=False)
	country = Column(String(100), nullable=False, default="US")
	latitude = Column(Float, nullable=True)
	longitude = Column(Float, nullable=True)

class User(Base):
	__tablename__ = "users"
	__table_args__ = (
		UniqueConstraint("username", name="uq_users_username"),
		UniqueConstraint("email", name="uq_users_email"),
	)

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)
	username = Column(String(50), nullable=False)
	email = Column(String(255), nullable=False)
	password_hash = Column(String(255), nullable=False)
	role = Column(enum_column(UserRole, "user_role"), nullable=False)
	business_name = Column(String(150), nullable=True)
	biography = Column(Text, nullable=True)
	profile_image_url = Column(String(500), nullable=True)
	created_at = Column(
		DateTime(timezone=True), nullable=False, server_default=func.now()
	)

	printers = relationship("Printer", back_populates="vendor")
	materials = relationship("Material", back_populates="vendor")
	saved_configurations = relationship("SavedConfiguration", back_populates="vendor")
	posts = relationship("Post", back_populates="vendor")
	client_jobs = relationship(
		"Job", foreign_keys="Job.client_id", back_populates="client"
	)
	vendor_jobs = relationship(
		"Job", foreign_keys="Job.vendor_id", back_populates="vendor"
	)
	commission_requests_as_client = relationship(
		"CommissionRequest",
		foreign_keys="CommissionRequest.client_id",
		back_populates="client",
	)
	commission_requests_as_vendor = relationship(
		"CommissionRequest",
		foreign_keys="CommissionRequest.vendor_id",
		back_populates="vendor",
	)
	queue_items = relationship("PrintQueueItem", back_populates="vendor")
	
	address_id = Column(Integer, ForeignKey("addresses.id"), nullable=True)
	address = relationship("Address", backref="user", uselist=False)
