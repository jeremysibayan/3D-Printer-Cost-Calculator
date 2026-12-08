from uuid import uuid4

import pytest

from app.core.auth import verify_password
from app.models.user import UserRole
from app.schemas.user import (
    AddressCreate,
    LoginRequest,
    UserCreate,
    UserUpdate,
)
from app.services.user import (
    authenticate_user,
    create_user,
    delete_user,
    issue_access_token,
    update_user,
)


def user_input(role=UserRole.CLIENT):
    username = f"service_user_{uuid4().hex[:8]}"

    return UserCreate(
        username=username,
        email=f"{username}@example.com",
        password="TestPassword123!",
        role=role,
    )


def test_service_create_user_hashes_password(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    assert new_user.id is not None
    assert verify_password(
        "TestPassword123!",
        new_user.password_hash,
    )


def test_service_create_user_rejects_duplicate(db_session):
    first_input = user_input()

    create_user(
        db_session,
        first_input,
    )

    with pytest.raises(ValueError):
        create_user(
            db_session,
            first_input,
        )


def test_authenticate_user_by_username(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    result = authenticate_user(
        db_session,
        LoginRequest(
            username_or_email=new_user.username,
            password="TestPassword123!",
        ),
    )

    assert result is not None
    assert result.id == new_user.id


def test_authenticate_user_by_email(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    result = authenticate_user(
        db_session,
        LoginRequest(
            username_or_email=new_user.email,
            password="TestPassword123!",
        ),
    )

    assert result is not None
    assert result.id == new_user.id


def test_authenticate_user_rejects_wrong_password(db_session):
    create_user(
        db_session,
        user_input(),
    )

    result = authenticate_user(
        db_session,
        LoginRequest(
            username_or_email="missing@example.com",
            password="WrongPassword123!",
        ),
    )

    assert result is None


def test_issue_access_token_returns_both_tokens(db_session):
    new_user = create_user(
        db_session,
        user_input(UserRole.VENDOR),
    )

    tokens = issue_access_token(new_user)

    assert tokens.access_token
    assert tokens.refresh_token
    assert tokens.token_type == "bearer"
    assert tokens.role == "vendor"


def test_update_user_with_explicit_address(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    updated_user = update_user(
        db_session,
        new_user.id,
        UserUpdate(
            biography="Updated biography",
            address=AddressCreate(
                street="123 Main Street",
                city="Los Angeles",
                state="CA",
                zip_code="90001",
                country="US",
                latitude=34.0522,
                longitude=-118.2437,
            ),
        ),
    )

    assert updated_user.biography == "Updated biography"
    assert updated_user.address is not None
    assert updated_user.address.city == "Los Angeles"
    assert updated_user.address.latitude == 34.0522
    assert updated_user.address.longitude == -118.2437


def test_update_user_can_remove_address(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    update_user(
        db_session,
        new_user.id,
        UserUpdate(
            address=AddressCreate(
                street="123 Main Street",
                city="Los Angeles",
                state="CA",
                zip_code="90001",
                latitude=34.0522,
                longitude=-118.2437,
            ),
        ),
    )

    updated_user = update_user(
        db_session,
        new_user.id,
        UserUpdate(address=None),
    )

    assert updated_user.address is None


def test_update_missing_user_raises_error(db_session):
    with pytest.raises(LookupError):
        update_user(
            db_session,
            999999,
            UserUpdate(biography="Missing user"),
        )


def test_delete_missing_user_raises_error(db_session):
    with pytest.raises(LookupError):
        delete_user(
            db_session,
            999999,
        )

def test_update_user_geocodes_address(
    db_session,
    monkeypatch,
):
    new_user = create_user(
        db_session,
        user_input(),
    )

    monkeypatch.setattr(
        "app.services.user.geocode_address",
        lambda **kwargs: (34.0522, -118.2437),
    )

    updated_user = update_user(
        db_session,
        new_user.id,
        UserUpdate(
            address=AddressCreate(
                street="123 Main Street",
                city="Los Angeles",
                state="CA",
                zip_code="90001",
                country="US",
            ),
        ),
    )

    assert updated_user.address is not None
    assert updated_user.address.latitude == 34.0522
    assert updated_user.address.longitude == -118.2437


def test_update_existing_address_preserves_coordinates(
    db_session,
    monkeypatch,
):
    new_user = create_user(
        db_session,
        user_input(),
    )

    update_user(
        db_session,
        new_user.id,
        UserUpdate(
            address=AddressCreate(
                street="123 Main Street",
                city="Los Angeles",
                state="CA",
                zip_code="90001",
                latitude=34.0522,
                longitude=-118.2437,
            ),
        ),
    )

    def geocoding_should_not_run(**kwargs):
        raise AssertionError(
            "Geocoding should not run for an unchanged address"
        )

    monkeypatch.setattr(
        "app.services.user.geocode_address",
        geocoding_should_not_run,
    )

    updated_user = update_user(
        db_session,
        new_user.id,
        UserUpdate(
            biography="Updated without changing address",
        ),
    )

    assert updated_user.address.latitude == 34.0522
    assert updated_user.address.longitude == -118.2437


def test_delete_user(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    result = delete_user(
        db_session,
        new_user.id,
    )

    assert result is None