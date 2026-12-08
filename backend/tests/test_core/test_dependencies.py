from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.core.dependencies import (
    get_current_user,
    get_optional_current_user,
    require_client,
    require_vendor,
)


def credentials(token):
    return HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials=token,
    )


def test_get_current_user_returns_user(monkeypatch):
    user = SimpleNamespace(id=1, role="vendor")
    db = SimpleNamespace(get=lambda model, user_id: user)

    monkeypatch.setattr(
        "app.core.dependencies.decode_access_token",
        lambda token: {"sub": "1"},
    )

    result = get_current_user(
        credentials("valid-token"),
        db,
    )

    assert result is user


def test_get_current_user_rejects_invalid_token(monkeypatch):
    db = SimpleNamespace()

    monkeypatch.setattr(
        "app.core.dependencies.decode_access_token",
        lambda token: None,
    )

    with pytest.raises(HTTPException) as error:
        get_current_user(credentials("bad-token"), db)

    assert error.value.status_code == 401


def test_get_current_user_rejects_missing_subject(monkeypatch):
    db = SimpleNamespace()

    monkeypatch.setattr(
        "app.core.dependencies.decode_access_token",
        lambda token: {},
    )

    with pytest.raises(HTTPException) as error:
        get_current_user(credentials("missing-sub"), db)

    assert error.value.status_code == 401


def test_get_current_user_rejects_missing_user(monkeypatch):
    db = SimpleNamespace(
        get=lambda model, user_id: None
    )

    monkeypatch.setattr(
        "app.core.dependencies.decode_access_token",
        lambda token: {"sub": "99"},
    )

    with pytest.raises(HTTPException) as error:
        get_current_user(credentials("unknown-user"), db)

    assert error.value.status_code == 401


def test_get_current_user_rejects_invalid_user_id(monkeypatch):
    db = SimpleNamespace(
        get=lambda model, user_id: None
    )

    monkeypatch.setattr(
        "app.core.dependencies.decode_access_token",
        lambda token: {"sub": "not-an-integer"},
    )

    with pytest.raises(HTTPException) as error:
        get_current_user(credentials("bad-user-id"), db)

    assert error.value.status_code == 401


def test_optional_user_returns_none_without_credentials():
    db = SimpleNamespace()

    result = get_optional_current_user(None, db)

    assert result is None


def test_optional_user_returns_none_for_invalid_token(monkeypatch):
    db = SimpleNamespace()

    monkeypatch.setattr(
        "app.core.dependencies.decode_access_token",
        lambda token: None,
    )

    result = get_optional_current_user(
        credentials("bad-token"),
        db,
    )

    assert result is None


def test_require_vendor_accepts_vendor():
    user = SimpleNamespace(role="vendor")

    assert require_vendor(user) is user


def test_require_vendor_rejects_client():
    user = SimpleNamespace(role="client")

    with pytest.raises(HTTPException) as error:
        require_vendor(user)

    assert error.value.status_code == 403


def test_require_client_accepts_client():
    user = SimpleNamespace(role="client")

    assert require_client(user) is user


def test_require_client_rejects_vendor():
    user = SimpleNamespace(role="vendor")

    with pytest.raises(HTTPException) as error:
        require_client(user)

    assert error.value.status_code == 403