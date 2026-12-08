from datetime import datetime, timezone
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.commissionrequest import (
	CommissionRequest,
	CommissionRequestStatus,
)
from app.models.job import Job
from app.models.printqueueitem import PrintQueueItem, QueueStatus
from app.schemas.printqueueitem import (
	PrintQueueItemCreate,
	PrintQueueItemUpdate,
)

from sqlalchemy.exc import IntegrityError


def _utcnow() -> datetime:
	return datetime.now(timezone.utc)


def _ensure_tz(dt: datetime | None) -> datetime | None:
	if dt is None:
		return None
	if dt.tzinfo is None:
		return dt.replace(tzinfo=timezone.utc)
	return dt


def _compute_progress_from_hours(
	remaining: float | None,
	total_hours: float | None,
	fallback_progress: int = 0,
) -> int:
	if remaining is None or total_hours is None or total_hours <= 0:
		return max(0, min(100, int(fallback_progress or 0)))
	if remaining <= 0:
		return 100
	ratio = 1.0 - (remaining / total_hours)
	return max(0, min(100, round(ratio * 100)))


def _sync_queue_item_state(
	item: PrintQueueItem,
	now: datetime,
	persist_changes: bool = False,
) -> bool:
	"""
	Computes live remaining time & progress from started_at when Printing.
	Returns True if underlying DB fields were mutated.
	"""
	mutated = False
	status = item.queue_status

	if status == QueueStatus.DONE:
		if item.time_remaining != 0.0:
			item.time_remaining = 0.0
			mutated = True
		if item.progress_percentage != 100:
			item.progress_percentage = 100
			mutated = True
		if item.completed_at is None:
			item.completed_at = now
			mutated = True
		return mutated

	if status == QueueStatus.PRINTING and item.time_remaining is not None:
		anchor = _ensure_tz(item.started_at) or now
		if item.started_at is None:
			item.started_at = now
			mutated = True

		elapsed_hours = max(0.0, (now - anchor).total_seconds() / 3600.0)
		remaining = max(0.0, round(float(item.time_remaining) - elapsed_hours, 4))

		total = item.total_hours
		if total is None or total < float(item.time_remaining):
			total = float(item.time_remaining)
			item.total_hours = total
			mutated = True

		if remaining <= 0.0:
			item.queue_status = QueueStatus.DONE
			item.time_remaining = 0.0
			item.progress_percentage = 100
			item.completed_at = now
			item.started_at = None
			mutated = True
		else:
			computed_progress = _compute_progress_from_hours(
				remaining=remaining,
				total_hours=total,
				fallback_progress=item.progress_percentage,
			)
			if item.progress_percentage != computed_progress:
				item.progress_percentage = computed_progress
				mutated = True

			# Expose live remaining hours on the returned ORM object without
			# resetting the anchor until a vendor saves or completion occurs
			if not persist_changes:
				item.time_remaining = remaining

	elif item.time_remaining is not None and (item.total_hours or 0) > 0:
		computed_progress = _compute_progress_from_hours(
			remaining=float(item.time_remaining),
			total_hours=float(item.total_hours),
			fallback_progress=item.progress_percentage,
		)
		if item.progress_percentage != computed_progress:
			item.progress_percentage = computed_progress
			mutated = True

	return mutated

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

	items = (
		query.order_by(
			PrintQueueItem.created_at.asc(),
			PrintQueueItem.id.asc(),
		)
		.all()
	)

	now = _utcnow()
	any_persisted = False

	for item in items:
		# If a Printing job has finished (remaining hit 0), persist Done + completed_at
		if (
			item.queue_status == QueueStatus.PRINTING
			and item.time_remaining is not None
		):
			anchor = _ensure_tz(item.started_at) or now
			elapsed_hours = max(0.0, (now - anchor).total_seconds() / 3600.0)
			remaining = max(0.0, float(item.time_remaining) - elapsed_hours)
			if remaining <= 0.0:
				_sync_queue_item_state(item, now, persist_changes=True)
				any_persisted = True
				continue

		_sync_queue_item_state(item, now, persist_changes=False)

	if any_persisted:
		db.commit()
		for item in items:
			db.refresh(item)

	return items


def update_print_queue_item(
	db: Session,
	queue_item_id: int,
	vendor_id: int,
	queue_in: PrintQueueItemUpdate,
) -> PrintQueueItem:
	db_queue_item = get_print_queue_item(db, queue_item_id, vendor_id)

	if db_queue_item is None:
		raise LookupError("Print queue item not found")

	now = _utcnow()
	update_data = queue_in.model_dump(exclude_unset=True)

	# First freeze any previously running countdown into time_remaining if needed
	if (
		db_queue_item.queue_status == QueueStatus.PRINTING
		and db_queue_item.time_remaining is not None
		and db_queue_item.started_at is not None
		and "time_remaining" not in update_data
	):
		elapsed_hours = max(
			0.0,
			(now - _ensure_tz(db_queue_item.started_at)).total_seconds() / 3600.0,
		)
		db_queue_item.time_remaining = max(
			0.0,
			round(float(db_queue_item.time_remaining) - elapsed_hours, 4),
		)

	for field, value in update_data.items():
		setattr(db_queue_item, field, value)

	next_status = db_queue_item.queue_status

	if next_status == QueueStatus.DONE:
		db_queue_item.time_remaining = 0.0
		db_queue_item.progress_percentage = 100
		if db_queue_item.completed_at is None:
			db_queue_item.completed_at = now
		db_queue_item.started_at = None

	elif next_status == QueueStatus.PRINTING:
		db_queue_item.completed_at = None

		if "total_hours" in update_data and update_data["total_hours"] is not None:
			db_queue_item.total_hours = float(update_data["total_hours"])

		if db_queue_item.time_remaining is not None:
			rem = max(0.0, float(db_queue_item.time_remaining))
			if rem <= 0.0:
				db_queue_item.queue_status = QueueStatus.DONE
				db_queue_item.time_remaining = 0.0
				db_queue_item.progress_percentage = 100
				db_queue_item.completed_at = now
				db_queue_item.started_at = None
			else:
				if (
					"time_remaining" in update_data
					or db_queue_item.total_hours is None
					or rem > float(db_queue_item.total_hours)
				):
					db_queue_item.total_hours = rem

				# Reset timer anchor whenever entering Printing or setting a new time_remaining
				if "time_remaining" in update_data or "queue_status" in update_data:
					db_queue_item.started_at = now

				db_queue_item.time_remaining = rem
				db_queue_item.progress_percentage = _compute_progress_from_hours(
					remaining=rem,
					total_hours=db_queue_item.total_hours,
					fallback_progress=db_queue_item.progress_percentage,
				)

	else:
		# Paused/Queued/Failed: clear active timer anchor while preserving remaining hours
		db_queue_item.started_at = None
		if db_queue_item.time_remaining is not None and db_queue_item.total_hours:
			db_queue_item.progress_percentage = _compute_progress_from_hours(
				remaining=float(db_queue_item.time_remaining),
				total_hours=float(db_queue_item.total_hours),
				fallback_progress=db_queue_item.progress_percentage,
			)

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
