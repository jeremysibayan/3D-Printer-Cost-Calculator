from uuid import uuid4

import pytest

from app.crud.printer import (
    create_printer,
    delete_printer,
    get_printer,
    get_printers,
    update_printer,
)
from app.crud.user import create_user
from app.models.user import UserRole
from app.schemas.printer import PrinterCreate, PrinterUpdate
from app.schemas.user import UserCreate


def create_vendor(db_session):
    username = f"printer_vendor_{uuid4().hex[:8]}"

    return create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
            role=UserRole.VENDOR,
        ),
    )


def printer_input():
    return PrinterCreate(
        model_name="Test Printer",
        power_consumption_watts=100.0,
        nozzle_diameter=0.4,
        max_print_speed=150,
        is_active=True,
    )


def test_create_printer(db_session):
    vendor = create_vendor(db_session)

    printer = create_printer(
        db_session,
        vendor.id,
        printer_input(),
    )

    assert printer.id is not None
    assert printer.vendor_id == vendor.id
    assert printer.model_name == "Test Printer"


def test_get_printer_and_printers(db_session):
    vendor = create_vendor(db_session)

    printer = create_printer(
        db_session,
        vendor.id,
        printer_input(),
    )

    result = get_printer(db_session, printer.id)
    printers = get_printers(db_session)

    assert result is not None
    assert result.id == printer.id
    assert any(item.id == printer.id for item in printers)


def test_update_printer(db_session):
    vendor = create_vendor(db_session)

    printer = create_printer(
        db_session,
        vendor.id,
        printer_input(),
    )

    updated = update_printer(
        db_session,
        printer.id,
        PrinterUpdate(
            model_name="Updated Printer",
            max_print_speed=200,
        ),
    )

    assert updated.model_name == "Updated Printer"
    assert updated.max_print_speed == 200


def test_delete_printer(db_session):
    vendor = create_vendor(db_session)

    printer = create_printer(
        db_session,
        vendor.id,
        printer_input(),
    )

    deleted = delete_printer(
        db_session,
        printer.id,
    )

    assert deleted.id == printer.id
    assert get_printer(db_session, printer.id) is None


def test_printer_crud_raises_for_missing_printer(db_session):
    with pytest.raises(LookupError):
        update_printer(
            db_session,
            999999,
            PrinterUpdate(model_name="Missing"),
        )

    with pytest.raises(LookupError):
        delete_printer(
            db_session,
            999999,
        )