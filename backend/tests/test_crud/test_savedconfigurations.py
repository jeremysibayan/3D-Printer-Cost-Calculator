from uuid import uuid4

import pytest

from app.crud.savedconfigurations import (
    create_saved_configuration,
    delete_saved_configuration,
    get_saved_configuration,
    get_saved_configurations,
    load_saved_configuration,
    update_saved_configuration,
)
from app.models.user import User, UserRole
from app.schemas.savedconfigurations import (
    SavedConfigurationCreate,
    SavedConfigurationUpdate,
)


def create_vendor(db_session):
    username = f"crud_vendor_{uuid4().hex[:8]}"

    vendor = User(
        username=username,
        email=f"{username}@example.com",
        password_hash="test-hash",
        role=UserRole.VENDOR,
    )

    db_session.add(vendor)
    db_session.commit()
    db_session.refresh(vendor)

    return vendor


def configuration_data():
    return {
        "printer": {
            "model_name": "CRUD Printer",
            "power_consumption_watts": 100.0,
            "number_of_printers": 1,
            "overhead_rate": 10.0,
        },
        "material": {
            "material_type": "PLA",
            "cost_per_gram_or_ml": 25.0,
            "estimated_weight_grams": 50.0,
        },
        "job_details": {
            "desired_strength": "standard",
            "infill_percentage": 20,
            "estimated_print_time_hours": 2.0,
            "support_material_grams": 5.0,
            "copy_quantity": 1,
        },
        "business": {
            "electricity_rate": 0.15,
            "labor_hours": 1.0,
            "labor_rate": 20.0,
            "target_profit_margin": 25.0,
        },
    }


def create_saved_build(db_session, vendor_id):
    build_input = SavedConfigurationCreate(
        config_name="CRUD Test Build",
        configuration=configuration_data(),
        build_cost=50.0,
    )

    return create_saved_configuration(
        db_session,
        vendor_id,
        build_input,
    )


def test_create_saved_configuration(db_session):
    vendor = create_vendor(db_session)

    saved_build = create_saved_build(
        db_session,
        vendor.id,
    )

    assert saved_build.id is not None
    assert saved_build.vendor_id == vendor.id
    assert saved_build.config_name == "CRUD Test Build"
    assert saved_build.build_cost == 50.0


def test_get_saved_configuration_only_returns_matching_vendor(
    db_session,
):
    vendor = create_vendor(db_session)

    saved_build = create_saved_build(
        db_session,
        vendor.id,
    )

    result = get_saved_configuration(
        db_session,
        saved_build.id,
        vendor.id,
    )

    assert result is not None
    assert result.id == saved_build.id

    wrong_vendor_result = get_saved_configuration(
        db_session,
        saved_build.id,
        vendor.id + 999999,
    )

    assert wrong_vendor_result is None


def test_get_saved_configurations(db_session):
    vendor = create_vendor(db_session)

    create_saved_build(db_session, vendor.id)
    create_saved_build(db_session, vendor.id)

    results = get_saved_configurations(
        db_session,
        vendor.id,
    )

    assert len(results) == 2


def test_update_saved_configuration(db_session):
    vendor = create_vendor(db_session)

    saved_build = create_saved_build(
        db_session,
        vendor.id,
    )

    update_input = SavedConfigurationUpdate(
        config_name="Updated CRUD Build",
        build_cost=75.0,
    )

    updated_build = update_saved_configuration(
        db_session,
        saved_build.id,
        vendor.id,
        update_input,
    )

    assert updated_build.config_name == "Updated CRUD Build"
    assert updated_build.build_cost == 75.0


def test_load_saved_configuration_updates_usage_data(
    db_session,
):
    vendor = create_vendor(db_session)

    saved_build = create_saved_build(
        db_session,
        vendor.id,
    )

    loaded_build = load_saved_configuration(
        db_session,
        saved_build.id,
        vendor.id,
    )

    assert loaded_build.number_of_times_built == 1
    assert loaded_build.date_last_used is not None


def test_delete_saved_configuration(db_session):
    vendor = create_vendor(db_session)

    saved_build = create_saved_build(
        db_session,
        vendor.id,
    )

    deleted_build = delete_saved_configuration(
        db_session,
        saved_build.id,
        vendor.id,
    )

    assert deleted_build.id == saved_build.id

    result = get_saved_configuration(
        db_session,
        saved_build.id,
        vendor.id,
    )

    assert result is None


def test_saved_configuration_not_found(db_session):
    vendor = create_vendor(db_session)

    with pytest.raises(LookupError):
        update_saved_configuration(
            db_session,
            999999,
            vendor.id,
            SavedConfigurationUpdate(
                config_name="Missing Build",
            ),
        )

    with pytest.raises(LookupError):
        load_saved_configuration(
            db_session,
            999999,
            vendor.id,
        )

    with pytest.raises(LookupError):
        delete_saved_configuration(
            db_session,
            999999,
            vendor.id,
        )