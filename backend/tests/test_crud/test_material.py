from uuid import uuid4

import pytest

from app.crud.material import (
    create_material,
    delete_material,
    get_material,
    get_materials,
    update_material,
)
from app.crud.user import create_user
from app.models.material import MaterialType
from app.models.user import UserRole
from app.schemas.material import MaterialCreate, MaterialUpdate
from app.schemas.user import UserCreate


def create_vendor(db_session):
    username = f"material_vendor_{uuid4().hex[:8]}"

    return create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
            role=UserRole.VENDOR,
        ),
    )


def material_input():
    return MaterialCreate(
        material_type=MaterialType.PLA,
        cost_per_gram_or_ml=25.0,
    )


def test_create_material(db_session):
    vendor = create_vendor(db_session)

    material = create_material(
        db_session,
        vendor.id,
        material_input(),
    )

    assert material.id is not None
    assert material.vendor_id == vendor.id
    assert material.material_type == MaterialType.PLA
    assert material.cost_per_gram_or_ml == 25.0


def test_get_material_and_materials(db_session):
    vendor = create_vendor(db_session)

    material = create_material(
        db_session,
        vendor.id,
        material_input(),
    )

    result = get_material(
        db_session,
        material.id,
    )

    materials = get_materials(db_session)

    assert result is not None
    assert result.id == material.id
    assert any(item.id == material.id for item in materials)


def test_update_material(db_session):
    vendor = create_vendor(db_session)

    material = create_material(
        db_session,
        vendor.id,
        material_input(),
    )

    updated = update_material(
        db_session,
        material.id,
        MaterialUpdate(
            material_type=MaterialType.PETG,
            cost_per_gram_or_ml=30.0,
        ),
    )

    assert updated.material_type == MaterialType.PETG
    assert updated.cost_per_gram_or_ml == 30.0


def test_delete_material(db_session):
    vendor = create_vendor(db_session)

    material = create_material(
        db_session,
        vendor.id,
        material_input(),
    )

    deleted = delete_material(
        db_session,
        material.id,
    )

    assert deleted.id == material.id
    assert get_material(db_session, material.id) is None


def test_material_crud_raises_for_missing_material(db_session):
    with pytest.raises(LookupError):
        update_material(
            db_session,
            999999,
            MaterialUpdate(cost_per_gram_or_ml=20.0),
        )

    with pytest.raises(LookupError):
        delete_material(
            db_session,
            999999,
        )