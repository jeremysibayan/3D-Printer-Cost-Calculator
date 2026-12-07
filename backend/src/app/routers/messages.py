from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.crud.message import (
    create_message,
    get_messages_for_user,
    mark_message_as_read,
)
from app.schemas.message import MessageCreate, MessageRead

from app.models.user import User
from app.services.email import send_email

router = APIRouter()


@router.get(
    "/messages",
    response_model=list[MessageRead],
)
def get_my_messages(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_messages_for_user(
        db=db,
        user_id=current_user.id,
    )


@router.post(
    "/messages",
    response_model=MessageRead,
    status_code=201,
)
def send_message(
    message_in: MessageCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    message = create_message(
        db=db,
        sender_id=current_user.id,
        message_in=message_in,
    )

    recipient = db.get(User, message_in.recipient_id)

    if recipient and recipient.email:
        background_tasks.add_task(
            send_email,
            recipient.email,
            f"New message from {current_user.username} - PrintCost",
            (
                f"You received a new message from "
                f"{current_user.username}.\n\n"
                f"{message_in.message_text}\n\n"
                f"Log in to PrintCost to respond."
            ),
        )

    return message


@router.patch(
    "/messages/{message_id}/read",
    response_model=MessageRead,
)
def read_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    message = mark_message_as_read(
        db=db,
        message_id=message_id,
        user_id=current_user.id,
    )

    if message is None:
        raise HTTPException(
            status_code=404,
            detail="Message not found.",
        )

    return message