from uuid import uuid4

import pytest

from app.crud.job import (
    create_job,
    delete_job,
    get_job,
    get_jobs,
    update_job,
)
from app.crud.material import create_material
from app.crud.printer import create_printer
from app.crud.user import create_user
from app.models.job import JobStatus
from app.models.material import MaterialType
from app.models.user import UserRole
from app.schemas.job import JobCreate, JobUpdate
from app.schemas.material import MaterialCreate
from app.schemas.printer import PrinterCreate
from app.schemas.user import UserCreate


def create_vendor(db_session):
    username = f"job_vendor_{uuid4().hex[:8]}"

    return create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
            role=UserRole.VENDOR,
        ),
    )


def create_job_dependencies(db_session):
    vendor = create_vendor(db_session)

    printer = create_printer(
        db_session,
        vendor.id,
        PrinterCreate(
            model_name="Job Test Printer",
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

    return vendor, printer, material


def job_input(printer_id, material_id):
    return JobCreate(
        printer_id=printer_id,
        material_id=material_id,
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
    )


def test_create_job(db_session):
    vendor, printer, material = create_job_dependencies(
        db_session
    )

    job = create_job(
        db_session,
        vendor.id,
        job_input(printer.id, material.id),
    )

    assert job.id is not None
    assert job.vendor_id == vendor.id
    assert job.printer_id == printer.id
    assert job.material_id == material.id
    assert job.status == JobStatus.DRAFT


def test_get_job_and_jobs(db_session):
    vendor, printer, material = create_job_dependencies(
        db_session
    )

    job = create_job(
        db_session,
        vendor.id,
        job_input(printer.id, material.id),
    )

    result = get_job(db_session, job.id)
    jobs = get_jobs(db_session)

    assert result is not None
    assert result.id == job.id
    assert any(item.id == job.id for item in jobs)


def test_update_job(db_session):
    vendor, printer, material = create_job_dependencies(
        db_session
    )

    job = create_job(
        db_session,
        vendor.id,
        job_input(printer.id, material.id),
    )

    updated = update_job(
        db_session,
        job.id,
        JobUpdate(
            total_cost=45.0,
            status=JobStatus.QUOTE_SENT,
        ),
    )

    assert updated.total_cost == 45.0
    assert updated.status == JobStatus.QUOTE_SENT


def test_delete_job(db_session):
    vendor, printer, material = create_job_dependencies(
        db_session
    )

    job = create_job(
        db_session,
        vendor.id,
        job_input(printer.id, material.id),
    )

    deleted = delete_job(
        db_session,
        job.id,
    )

    assert deleted.id == job.id
    assert get_job(db_session, job.id) is None


def test_job_crud_raises_for_missing_job(db_session):
    with pytest.raises(LookupError):
        update_job(
            db_session,
            999999,
            JobUpdate(total_cost=10.0),
        )

    with pytest.raises(LookupError):
        delete_job(
            db_session,
            999999,
        )