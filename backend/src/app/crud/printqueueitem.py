from sqlalchemy.orm import Session

from app.models.printqueueitem import PrintQueueItem
from app.schemas.printqueueitem import (
    PrintQueueItemCreate,
    PrintQueueItemUpdate,
)


def create_print_queue_item(
    db: Session,
    vendor_id: int,
    queue_in: PrintQueueItemCreate,
) -> PrintQueueItem:
    db_queue_item = PrintQueueItem(
        vendor_id=vendor_id,
        **queue_in.model_dump(),
    )

    db.add(db_queue_item)
    db.commit()
    db.refresh(db_queue_item)

    return db_queue_item


def get_print_queue_item(
    db: Session,
    queue_item_id: int,
) -> PrintQueueItem | None:
    return db.get(PrintQueueItem, queue_item_id)


def get_print_queue_items(
    db: Session,
) -> list[PrintQueueItem]:
    return db.query(PrintQueueItem).all()


def update_print_queue_item(
    db: Session,
    queue_item_id: int,
    queue_in: PrintQueueItemUpdate,
) -> PrintQueueItem:
    db_queue_item = db.get(PrintQueueItem, queue_item_id)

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
) -> PrintQueueItem:
    db_queue_item = db.get(PrintQueueItem, queue_item_id)

    if db_queue_item is None:
        raise LookupError("Print queue item not found")

    db.delete(db_queue_item)
    db.commit()

    return db_queue_item