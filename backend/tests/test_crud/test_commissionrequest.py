from uuid import uuid4

import pytest

from app.crud.commissionrequest import (
    create_commission_request,
    decline_commission_request,
    decide_commission_request,
    get_commission_request_for_user,
    get_commission_requests_for_user,
    submit_commission_quote,
)
from app.crud.post import create_post
from app.crud.user import create_user
from app.models.commissionrequest import CommissionRequestStatus
from app.models.material import MaterialType
from app.models.user import UserRole
from app.schemas.commissionrequest import (
    CommissionDecision,
    CommissionQuote,
    CommissionRequestCreate,
)
from app.schemas.post import PostCreate
from app.schemas.user import UserCreate


def create_test_user(db_session, role):
    username = f"commission_{role}_{uuid4().hex[:8]}"

    return create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
            role=role,
        ),
    )


def create_request(db_session):
    client = create_test_user(
        db_session,
        UserRole.CLIENT,
    )
    vendor = create_test_user(
        db_session,
        UserRole.VENDOR,
    )

    listing = create_post(
        db_session,
        vendor.id,
        PostCreate(
            title="Commission Test Listing",
            description="A listing for commission testing.",
            material_type=MaterialType.PLA,
            category="Models",
            base_price=30.0,
        ),
    )

    request = create_commission_request(
        db_session,
        client.id,
        CommissionRequestCreate(
            listing_id=listing.id,
            item_name="Custom Test Model",
            description="Please create this test model.",
            budget=50.0,
            material_type=MaterialType.PLA,
            delivery_days=7,
        ),
    )

    return client, vendor, listing, request


def test_create_commission_request(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    assert request.id is not None
    assert request.client_id == client.id
    assert request.vendor_id == vendor.id
    assert request.listing_id == listing.id
    assert request.status == CommissionRequestStatus.SUBMITTED


def test_get_commission_request_for_user(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    client_result = get_commission_request_for_user(
        db_session,
        request.id,
        client.id,
    )

    vendor_result = get_commission_request_for_user(
        db_session,
        request.id,
        vendor.id,
    )

    assert client_result.id == request.id
    assert vendor_result.id == request.id


def test_get_commission_requests_for_user(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    client_requests = get_commission_requests_for_user(
        db_session,
        client.id,
        "client",
    )

    vendor_requests = get_commission_requests_for_user(
        db_session,
        vendor.id,
        "vendor",
    )

    assert any(item.id == request.id for item in client_requests)
    assert any(item.id == request.id for item in vendor_requests)


def test_vendor_can_submit_quote(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    quoted_request = submit_commission_quote(
        db_session,
        request.id,
        vendor.id,
        CommissionQuote(
            quoted_price=75.0,
            vendor_message="Quote from pytest.",
        ),
    )

    assert quoted_request.status == CommissionRequestStatus.QUOTED
    assert quoted_request.quoted_price == 75.0
    assert quoted_request.vendor_message == "Quote from pytest."


def test_client_can_accept_quote(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    submit_commission_quote(
        db_session,
        request.id,
        vendor.id,
        CommissionQuote(quoted_price=75.0),
    )

    accepted_request = decide_commission_request(
        db_session,
        request.id,
        client.id,
        CommissionDecision(action="accepted"),
    )

    assert accepted_request.status == CommissionRequestStatus.ACCEPTED


def test_vendor_can_decline_submitted_request(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    declined_request = decline_commission_request(
        db_session,
        request.id,
        vendor.id,
    )

    assert (
        declined_request.status
        == CommissionRequestStatus.VENDOR_DECLINED
    )


def test_commission_request_not_found(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    with pytest.raises(LookupError):
        submit_commission_quote(
            db_session,
            999999,
            vendor.id,
            CommissionQuote(quoted_price=50.0),
        )

    with pytest.raises(LookupError):
        decline_commission_request(
            db_session,
            999999,
            vendor.id,
        )

def test_client_can_request_negotiation(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    submit_commission_quote(
        db_session,
        request.id,
        vendor.id,
        CommissionQuote(quoted_price=75.0),
    )

    updated_request = decide_commission_request(
        db_session,
        request.id,
        client.id,
        CommissionDecision(
            action="negotiate",
            client_message="Can we discuss the price?",
        ),
    )

    assert (
        updated_request.status
        == CommissionRequestStatus.NEGOTIATION_REQUESTED
    )
    assert (
        updated_request.client_message
        == "Can we discuss the price?"
    )


def test_client_can_reject_quote(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    submit_commission_quote(
        db_session,
        request.id,
        vendor.id,
        CommissionQuote(quoted_price=75.0),
    )

    rejected_request = decide_commission_request(
        db_session,
        request.id,
        client.id,
        CommissionDecision(action="rejected"),
    )

    assert (
        rejected_request.status
        == CommissionRequestStatus.REJECTED
    )


def test_quote_requires_submitted_request(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    submit_commission_quote(
        db_session,
        request.id,
        vendor.id,
        CommissionQuote(quoted_price=75.0),
    )

    with pytest.raises(ValueError):
        submit_commission_quote(
            db_session,
            request.id,
            vendor.id,
            CommissionQuote(quoted_price=90.0),
        )


def test_wrong_vendor_cannot_submit_quote(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    other_vendor = create_test_user(
        db_session,
        UserRole.VENDOR,
    )

    with pytest.raises(LookupError):
        submit_commission_quote(
            db_session,
            request.id,
            other_vendor.id,
            CommissionQuote(quoted_price=75.0),
        )


def test_wrong_client_cannot_decide_request(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    submit_commission_quote(
        db_session,
        request.id,
        vendor.id,
        CommissionQuote(quoted_price=75.0),
    )

    other_client = create_test_user(
        db_session,
        UserRole.CLIENT,
    )

    with pytest.raises(LookupError):
        decide_commission_request(
            db_session,
            request.id,
            other_client.id,
            CommissionDecision(action="accepted"),
        )


def test_invalid_commission_decision_raises_error(db_session):
    client, vendor, listing, request = create_request(
        db_session
    )

    submit_commission_quote(
        db_session,
        request.id,
        vendor.id,
        CommissionQuote(quoted_price=75.0),
    )

    with pytest.raises(ValueError):
        decide_commission_request(
            db_session,
            request.id,
            client.id,
            CommissionDecision(action="invalid-action"),
        )