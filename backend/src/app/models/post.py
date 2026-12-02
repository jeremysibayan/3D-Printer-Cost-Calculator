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

from app.core.database import Base

from app.models.material import MaterialType


def enum_column(enum_class, name):
    """Create a SQLAlchemy enum column."""
    return SAEnum(
        enum_class,
        name=name,
        native_enum=False,
        validate_strings=True,
        values_callable=lambda enum_cls: [item.value for item in enum_cls],
    )


class PostType(str, PyEnum):
    PRODUCT = "product"
    COMMISSION = "commission"


class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    post_type = Column(enum_column(PostType, "post_type"), nullable=False)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    material_type = Column(
        enum_column(MaterialType, "post_material_type"),
        nullable=False,
    )
    base_price = Column(Float, nullable=False)
    category = Column(String(100), nullable=False)
    estimated_delivery_days = Column(Integer, nullable=False)
    distance = Column(Float, nullable=False, default=0)
    image_url = Column(String(255), nullable=True)

    vendor = relationship("User", back_populates="posts")

    @property
    def account_name(self):
        if self.vendor:
            return self.vendor.business_name or self.vendor.username
        return None