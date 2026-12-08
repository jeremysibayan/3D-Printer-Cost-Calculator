from uuid import uuid4

import pytest

from app.crud.post import (
    create_post,
    delete_post,
    get_post,
    get_posts,
    update_post,
)
from app.crud.user import create_user
from app.models.material import MaterialType
from app.models.user import UserRole
from app.schemas.post import PostCreate, PostUpdate
from app.schemas.user import UserCreate


def create_vendor(db_session):
    username = f"post_vendor_{uuid4().hex[:8]}"

    return create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
            role=UserRole.VENDOR,
        ),
    )


def post_input():
    return PostCreate(
        title="Test Listing",
        description="A test 3D printed item.",
        material_type=MaterialType.PLA,
        category="Test Models",
        base_price=25.0,
        image_url="https://example.com/test-model.png",
    )


def test_create_post(db_session):
    vendor = create_vendor(db_session)

    post = create_post(
        db_session,
        vendor.id,
        post_input(),
    )

    assert post.id is not None
    assert post.vendor_id == vendor.id
    assert post.title == "Test Listing"
    assert post.base_price == 25.0
    assert str(post.image_url) == "https://example.com/test-model.png"


def test_get_post_and_posts(db_session):
    vendor = create_vendor(db_session)

    post = create_post(
        db_session,
        vendor.id,
        post_input(),
    )

    result = get_post(db_session, post.id)
    posts = get_posts(db_session)

    assert result is not None
    assert result.id == post.id
    assert any(item.id == post.id for item in posts)


def test_update_post(db_session):
    vendor = create_vendor(db_session)

    post = create_post(
        db_session,
        vendor.id,
        post_input(),
    )

    updated = update_post(
        db_session,
        post.id,
        PostUpdate(
            title="Updated Listing",
            base_price=40.0,
        ),
    )

    assert updated.title == "Updated Listing"
    assert updated.base_price == 40.0


def test_delete_post(db_session):
    vendor = create_vendor(db_session)

    post = create_post(
        db_session,
        vendor.id,
        post_input(),
    )

    deleted = delete_post(
        db_session,
        post.id,
    )

    assert deleted.id == post.id
    assert get_post(db_session, post.id) is None


def test_post_crud_raises_for_missing_post(db_session):
    with pytest.raises(LookupError):
        update_post(
            db_session,
            999999,
            PostUpdate(title="Missing Listing"),
        )

    with pytest.raises(LookupError):
        delete_post(
            db_session,
            999999,
        )