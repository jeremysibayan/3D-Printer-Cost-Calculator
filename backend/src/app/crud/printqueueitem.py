from sqlalchemy.orm import Session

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
    vendor_id: int,
) -> list[PrintQueueItem]:
    return (
        db.query(PrintQueueItem)
        .filter(
            PrintQueueItem.vendor_id == vendor_id,
        )
        .order_by(
            PrintQueueItem.created_at.asc(),
            PrintQueueItem.id.asc(),
        )
        .all()
    )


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