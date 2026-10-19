from datetime import datetime

from sqlalchemy import DateTime, Enum, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


# column_name: Mapped[data type]
# unique = True (uniquely identifies each user)
# nullable = False (field is required)

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key = True,
        autoincrement = True,
    )

    username: Mapped[str] = mapped_column(
            String(50),
            unique = True,
            nullable = False,
            index = True,
        )

    email: Mapped[str] = mapped_column(
        String(255),
        unique = True,
        nullable = False,
        index = True,
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable = False,
    )

    role: Mapped[str] = mapped_column(
        Enum("client", "vendor", name="user_role"),
        nullable = False,
    )

    business_name: Mapped[str | None] = mapped_column(
        String(150),
        nullable = True,
    )

    biography: Mapped[datetime] = mapped_column(
        DateTime,
        default = datetime.utcnow,
        nullable = False,
    )