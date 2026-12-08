from uuid import uuid4

from app.crud.message import (
    create_message,
    get_messages_for_user,
    mark_message_as_read,
)
from app.crud.user import create_user
from app.models.user import UserRole
from app.schemas.message import MessageCreate
from app.schemas.user import UserCreate


def create_user_for_message(db_session, role):
    username = f"message_{role}_{uuid4().hex[:8]}"

    return create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
            role=role,
        ),
    )


def test_create_message(db_session):
    sender = create_user_for_message(
        db_session,
        UserRole.CLIENT,
    )
    recipient = create_user_for_message(
        db_session,
        UserRole.VENDOR,
    )

    message = create_message(
        db_session,
        sender.id,
        MessageCreate(
            recipient_id=recipient.id,
            message_text="Hello from pytest.",
        ),
    )

    assert message.id is not None
    assert message.sender_id == sender.id
    assert message.recipient_id == recipient.id
    assert message.message_text == "Hello from pytest."
    assert message.read_at is None


def test_get_messages_for_user_returns_sent_and_received(
    db_session,
):
    sender = create_user_for_message(
        db_session,
        UserRole.CLIENT,
    )
    recipient = create_user_for_message(
        db_session,
        UserRole.VENDOR,
    )

    sent_message = create_message(
        db_session,
        sender.id,
        MessageCreate(
            recipient_id=recipient.id,
            message_text="Sent message",
        ),
    )

    received_message = create_message(
        db_session,
        recipient.id,
        MessageCreate(
            recipient_id=sender.id,
            message_text="Received message",
        ),
    )

    sender_messages = get_messages_for_user(
        db_session,
        sender.id,
    )

    message_ids = {message.id for message in sender_messages}

    assert sent_message.id in message_ids
    assert received_message.id in message_ids


def test_mark_message_as_read(db_session):
    sender = create_user_for_message(
        db_session,
        UserRole.CLIENT,
    )
    recipient = create_user_for_message(
        db_session,
        UserRole.VENDOR,
    )

    message = create_message(
        db_session,
        sender.id,
        MessageCreate(
            recipient_id=recipient.id,
            message_text="Please mark this as read.",
        ),
    )

    updated_message = mark_message_as_read(
        db_session,
        message.id,
        recipient.id,
    )

    assert updated_message is not None
    assert updated_message.read_at is not None


def test_mark_message_as_read_rejects_wrong_recipient(
    db_session,
):
    sender = create_user_for_message(
        db_session,
        UserRole.CLIENT,
    )
    recipient = create_user_for_message(
        db_session,
        UserRole.VENDOR,
    )

    message = create_message(
        db_session,
        sender.id,
        MessageCreate(
            recipient_id=recipient.id,
            message_text="Private message",
        ),
    )

    result = mark_message_as_read(
        db_session,
        message.id,
        sender.id,
    )

    assert result is None
    assert message.read_at is None