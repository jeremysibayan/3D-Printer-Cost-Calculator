from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True,
    )

    sender_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    recipient_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    listing_id: Mapped[int | None] = mapped_column(
        ForeignKey("posts.id"),
        nullable=True,
        index=True,
    )

    commission_request_id: Mapped[int | None] = mapped_column(
        ForeignKey("commission_requests.id"),
        nullable=True,
        index=True,
    )

    message_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    read_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    sender = relationship(
        "User",
        foreign_keys=[sender_id],
    )

    recipient = relationship(
        "User",
        foreign_keys=[recipient_id],
    )

    @property
    def sender_username(self) -> str | None:
        return self.sender.username if self.sender else None

    @property
    def recipient_username(self) -> str | None:
        return self.recipient.username if self.recipient else None

    @property
    def sender_profile_image_url(self) -> str | None:
        return (
            self.sender.profile_image_url
            if self.sender
            else None
        )

    @property
    def recipient_profile_image_url(self) -> str | None:
        return (
            self.recipient.profile_image_url
            if self.recipient
            else None
        )