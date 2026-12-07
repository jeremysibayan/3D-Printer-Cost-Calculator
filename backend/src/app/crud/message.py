from datetime import datetime, timezone

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models.message import Message
from app.schemas.message import MessageCreate


def create_message(
    db: Session,
    sender_id: int,
    message_in: MessageCreate,
) -> Message:
    message = Message(
        sender_id=sender_id,
        **message_in.model_dump(),
    )

    db.add(message)
    db.commit()
    db.refresh(message)

    return message


def get_messages_for_user(
    db: Session,
    user_id: int,
) -> list[Message]:
    statement = (
        select(Message)
        .where(
            or_(
                Message.sender_id == user_id,
                Message.recipient_id == user_id,
            )
        )
        .order_by(Message.created_at.asc())
    )

    return list(db.scalars(statement).all())


def mark_message_as_read(
    db: Session,
    message_id: int,
    user_id: int,
) -> Message | None:
    statement = select(Message).where(
        Message.id == message_id,
        Message.recipient_id == user_id,
    )

    message = db.scalar(statement)

    if message is None:
        return None

    message.read_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(message)

    return message