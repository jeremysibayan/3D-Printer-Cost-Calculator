from uuid import uuid4

import pytest

from app.core.auth import verify_password
from app.crud.user import (
    create_user,
    delete_user,
    get_user,
    get_users,
    update_user,
)
from app.models.user import UserRole
from app.schemas.user import UserCreate, UserUpdate


def user_input():
    username = f"crud_user_{uuid4().hex[:8]}"

    return UserCreate(
        username=username,
        email=f"{username}@example.com",
        password="TestPassword123!",
        role=UserRole.CLIENT,
    )


def test_create_user_hashes_password(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    assert new_user.id is not None
    assert new_user.password_hash != "TestPassword123!"
    assert verify_password(
        "TestPassword123!",
        new_user.password_hash,
    )


def test_get_user(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    result = get_user(
        db_session,
        new_user.id,
    )

    assert result is not None
    assert result.id == new_user.id


def test_get_users(db_session):
    create_user(db_session, user_input())
    create_user(db_session, user_input())

    users = get_users(db_session)

    assert len(users) >= 2


def test_create_user_rejects_duplicate_username(db_session):
    first_user_input = user_input()

    create_user(
        db_session,
        first_user_input,
    )

    duplicate_input = UserCreate(
        username=first_user_input.username,
        email=f"other_{uuid4().hex[:8]}@example.com",
        password="TestPassword123!",
        role=UserRole.CLIENT,
    )

    with pytest.raises(ValueError):
        create_user(
            db_session,
            duplicate_input,
        )


def test_update_user(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    updated_user = update_user(
        db_session,
        new_user.id,
        UserUpdate(
            username=f"updated_{uuid4().hex[:8]}",
            biography="Updated biography",
        ),
    )

    assert updated_user.biography == "Updated biography"
    assert updated_user.username.startswith("updated_")


def test_delete_user(db_session):
    new_user = create_user(
        db_session,
        user_input(),
    )

    deleted_user = delete_user(
        db_session,
        new_user.id,
    )

    assert deleted_user.id == new_user.id
    assert get_user(db_session, new_user.id) is None


def test_user_crud_raises_for_missing_user(db_session):
    with pytest.raises(LookupError):
        update_user(
            db_session,
            999999,
            UserUpdate(
                biography="Does not exist",
            ),
        )

    with pytest.raises(LookupError):
        delete_user(
            db_session,
            999999,
        )