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
    func,
)
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.material import MaterialType


def enum_column(enum_class, name):
    return SAEnum(
        enum_class,
        name=name,
        native_enum=False,
        validate_strings=True,
        values_callable=lambda enum_cls: [
            item.value for item in enum_cls
        ],
    )

class CommissionRequestStatus(str, PyEnum):
    SUBMITTED = "submitted"
    QUOTED = "quoted"
    NEGOTIATION_REQUESTED = "negotiation_requested"
    VENDOR_DECLINED = "vendor_declined"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class CommissionRequest(Base):
    __tablename__ = "commission_requests"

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

    listing_id = Column(
        Integer,
        ForeignKey("posts.id"),
        nullable=False,
        index=True,
    )

    client_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    vendor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    item_name = Column(String(150), nullable=False)

    description = Column(Text, nullable=False)

    budget = Column(Float, nullable=False)

    material_type = Column(
        enum_column(
            MaterialType,
            "commission_material_type",
        ),
        nullable=False,
    )

    delivery_days = Column(Integer, nullable=False)

    status = Column(
        enum_column(
            CommissionRequestStatus,
            "commission_request_status",
        ),
        nullable=False,
        default=CommissionRequestStatus.SUBMITTED,
        server_default="submitted",
    )

    quoted_price = Column(Float, nullable=True)

    vendor_message = Column(Text, nullable=True)
    client_message = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    client = relationship(
        "User",
        foreign_keys=[client_id],
        back_populates="commission_requests_as_client",
    )

    vendor = relationship(
        "User",
        foreign_keys=[vendor_id],
        back_populates="commission_requests_as_vendor",
    )

    listing = relationship("Post")

    job = relationship(
        "Job",
        back_populates="commission_requests",
    )