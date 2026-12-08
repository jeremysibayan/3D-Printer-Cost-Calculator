from uuid import uuid4

import pytest

from app.crud.job import create_job
from app.crud.material import create_material
from app.crud.printqueueitem import (
    create_print_queue_item,
    delete_print_queue_item,
    get_print_queue_item,
    get_print_queue_items,
    update_print_queue_item,
)
from app.crud.printer import create_printer
from app.crud.user import create_user
from app.models.job import JobStatus
from app.models.material import MaterialType
from app.models.printqueueitem import QueueStatus
from app.models.user import UserRole
from app.schemas.job import JobCreate
from app.schemas.material import MaterialCreate
from app.schemas.printqueueitem import (
    PrintQueueItemCreate,
    PrintQueueItemUpdate,
)
from app.schemas.printer import PrinterCreate
from app.schemas.user import UserCreate


def create_queue_dependencies(db_session):
    username = f"queue_vendor_{uuid4().hex[:8]}"

    vendor = create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
            role=UserRole.VENDOR,
        ),
    )

    printer = create_printer(
        db_session,
        vendor.id,
        PrinterCreate(
            model_name="Queue Test Printer",
            power_consumption_watts=100.0,
            nozzle_diameter=0.4,
            max_print_speed=150,
        ),
    )

    material = create_material(
        db_session,
        vendor.id,
        MaterialCreate(
            material_type=MaterialType.PLA,
            cost_per_gram_or_ml=25.0,
        ),
    )

    job = create_job(
        db_session,
        vendor.id,
        JobCreate(
            printer_id=printer.id,
            material_id=material.id,
            filament_weight_grams=50.0,
            print_time_hours=2.0,
            material_cost=10.0,
            electricity_cost=2.0,
            labor_cost=20.0,
            overhead_cost=5.0,
            total_cost=37.0,
            recommended_quote_price=50.0,
            final_quoted_price=50.0,
            status=JobStatus.DRAFT,
        ),
    )

    return vendor, job


def create_queue_item(db_session):
    vendor, job = create_queue_dependencies(db_session)

    queue_item = create_print_queue_item(
        db_session,
        vendor.id,
        PrintQueueItemCreate(
            job_id=job.id,
            queue_status=QueueStatus.QUEUED,
            progress_percentage=0,
            priority=0,
        ),
    )

    return vendor, job, queue_item


def test_create_print_queue_item(db_session):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    assert queue_item.id is not None
    assert queue_item.vendor_id == vendor.id
    assert queue_item.job_id == job.id
    assert queue_item.queue_status == QueueStatus.QUEUED
    assert queue_item.progress_percentage == 0


def test_get_print_queue_item(db_session):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    result = get_print_queue_item(
        db_session,
        queue_item.id,
        vendor.id,
    )

    assert result is not None
    assert result.id == queue_item.id


def test_get_print_queue_items_for_vendor(db_session):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    results = get_print_queue_items(
        db_session,
        vendor.id,
        "vendor",
    )

    assert any(item.id == queue_item.id for item in results)


def test_update_print_queue_item(db_session):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    updated = update_print_queue_item(
        db_session,
        queue_item.id,
        vendor.id,
        PrintQueueItemUpdate(
            queue_status=QueueStatus.PRINTING,
            progress_percentage=50,
            priority=1,
        ),
    )

    assert updated.queue_status == QueueStatus.PRINTING
    assert updated.progress_percentage == 50
    assert updated.priority == 1


def test_delete_print_queue_item(db_session):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    deleted = delete_print_queue_item(
        db_session,
        queue_item.id,
        vendor.id,
    )

    assert deleted.id == queue_item.id
    assert (
        get_print_queue_item(
            db_session,
            queue_item.id,
            vendor.id,
        )
        is None
    )


def test_print_queue_item_not_found(db_session):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    with pytest.raises(LookupError):
        update_print_queue_item(
            db_session,
            999999,
            vendor.id,
            PrintQueueItemUpdate(
                progress_percentage=25,
            ),
        )

    with pytest.raises(LookupError):
        delete_print_queue_item(
            db_session,
            999999,
            vendor.id,
        )

def test_duplicate_print_queue_item_raises_value_error(
    db_session,
):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    with pytest.raises(ValueError):
        create_print_queue_item(
            db_session,
            vendor.id,
            PrintQueueItemCreate(
                job_id=job.id,
                queue_status=QueueStatus.QUEUED,
                progress_percentage=0,
                priority=0,
            ),
        )


def test_queue_item_is_hidden_from_wrong_vendor(
    db_session,
):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    result = get_print_queue_item(
        db_session,
        queue_item.id,
        vendor.id + 999999,
    )

    assert result is None


def test_update_queue_item_rejects_wrong_vendor(
    db_session,
):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    with pytest.raises(LookupError):
        update_print_queue_item(
            db_session,
            queue_item.id,
            vendor.id + 999999,
            PrintQueueItemUpdate(
                progress_percentage=50,
            ),
        )


def test_delete_queue_item_rejects_wrong_vendor(
    db_session,
):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    with pytest.raises(LookupError):
        delete_print_queue_item(
            db_session,
            queue_item.id,
            vendor.id + 999999,
        )


def test_update_queue_item_can_set_completed_status(
    db_session,
):
    vendor, job, queue_item = create_queue_item(
        db_session
    )

    updated = update_print_queue_item(
        db_session,
        queue_item.id,
        vendor.id,
        PrintQueueItemUpdate(
            queue_status=QueueStatus.DONE,
            progress_percentage=100,
        ),
    )

    assert updated.queue_status == QueueStatus.DONE
    assert updated.progress_percentage == 100