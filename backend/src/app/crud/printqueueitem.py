from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.commissionrequest import (
    CommissionRequest,
    CommissionRequestStatus,
)
from app.models.job import Job
from app.models.printqueueitem import PrintQueueItem
from app.schemas.printqueueitem import (
    PrintQueueItemCreate,
    PrintQueueItemUpdate,
)

from sqlalchemy.exc import IntegrityError


def create_print_queue_item(
    db: Session,
    vendor_id: int,
    queue_in: PrintQueueItemCreate,
) -> PrintQueueItem:
    db_queue_item = PrintQueueItem(
        vendor_id=vendor_id,
        **queue_in.model_dump(),
    )

    try:
        db.add(db_queue_item)
        db.commit()
        db.refresh(db_queue_item)

    except IntegrityError:
        db.rollback()
        raise ValueError("This job is already in the print queue or is invalid")
        
    
    return db_queue_item


def add_commission_request_to_queue(
    db: Session,
    request_id: int,
    vendor_id: int,
) -> PrintQueueItem:
    request = (
        db.query(CommissionRequest)
        .filter(
            CommissionRequest.id == request_id,
            CommissionRequest.vendor_id == vendor_id,
            CommissionRequest.status
            == CommissionRequestStatus.ACCEPTED,
        )
        .first()
    )

    if request is None:
        raise LookupError(
            "Accepted commission request not found"
        )

    existing_item = (
        db.query(PrintQueueItem)
        .filter(
            PrintQueueItem.commission_request_id
            == request_id
        )
        .first()
    )

    if existing_item is not None:
        raise ValueError(
            "This request is already in the print queue"
        )

    queue_item = PrintQueueItem(
        commission_request_id=request_id,
        vendor_id=vendor_id,
    )

    db.add(queue_item)
    db.commit()
    db.refresh(queue_item)

    return queue_item

def add_paid_commission_request_to_queue(
    db: Session,
    request_id: int,
    client_id: int,
) -> PrintQueueItem:
    request = (
        db.query(CommissionRequest)
        .filter(
            CommissionRequest.id == request_id,
            CommissionRequest.client_id == client_id,
            CommissionRequest.status
            == CommissionRequestStatus.ACCEPTED,
        )
        .first()
    )

    if request is None:
        raise LookupError(
            "Accepted commission request not found."
        )

    existing_item = (
        db.query(PrintQueueItem)
        .filter(
            PrintQueueItem.commission_request_id
            == request_id
        )
        .first()
    )

    if existing_item is not None:
        raise ValueError(
            "This request is already in the print queue."
        )

    queue_item = PrintQueueItem(
        commission_request_id=request_id,
        vendor_id=request.vendor_id,
        queue_status="Queued",
        progress_percentage=0,
        priority=0,
    )

    db.add(queue_item)
    db.commit()
    db.refresh(queue_item)

    return queue_item


def get_print_queue_item(
    db: Session,
    queue_item_id: int,
    vendor_id: int,
) -> PrintQueueItem | None:
    return (
        db.query(PrintQueueItem)
        .filter(
            PrintQueueItem.id == queue_item_id,
            PrintQueueItem.vendor_id == vendor_id,
        )
        .first()
    )


def get_print_queue_items(
    db: Session,
    user_id: int,
    role: str,
) -> list[PrintQueueItem]:
    query = (
        db.query(PrintQueueItem)
        .outerjoin(
            Job,
            PrintQueueItem.job_id == Job.id,
        )
        .outerjoin(
            CommissionRequest,
            PrintQueueItem.commission_request_id
            == CommissionRequest.id,
        )
    )

    if role == "vendor":
        query = query.filter(
            PrintQueueItem.vendor_id == user_id
        )
    else:
        query = query.filter(
            or_(
                Job.client_id == user_id,
                CommissionRequest.client_id == user_id,
            )
        )

    return query.order_by(
        PrintQueueItem.created_at.asc(),
        PrintQueueItem.id.asc(),
    ).all()


def update_print_queue_item(
    db: Session,
    queue_item_id: int,
    vendor_id: int,
    queue_in: PrintQueueItemUpdate,
) -> PrintQueueItem:
    db_queue_item = get_print_queue_item(db, queue_item_id, vendor_id)

    if db_queue_item is None:
        raise LookupError("Print queue item not found")

    update_data = queue_in.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(db_queue_item, field, value)

    db.commit()
    db.refresh(db_queue_item)

    return db_queue_item


def delete_print_queue_item(
    db: Session,
    queue_item_id: int,
    vendor_id: int,
) -> PrintQueueItem:
    db_queue_item = get_print_queue_item(db, queue_item_id, vendor_id)

    if db_queue_item is None:
        raise LookupError("Print queue item not found")

    db.delete(db_queue_item)
    db.commit()

    return db_queue_item
