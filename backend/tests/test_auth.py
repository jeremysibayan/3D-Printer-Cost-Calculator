from app.core.auth import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    decode_refresh_token,
    hash_password,
    verify_password,
)


def test_hash_password_does_not_return_plain_text():
    password = "TestPassword123!"

    hashed_password = hash_password(password)

    assert hashed_password != password
    assert verify_password(password, hashed_password) is True


def test_verify_password_rejects_wrong_password():
    hashed_password = hash_password("CorrectPassword123!")

    assert (
        verify_password(
            "WrongPassword123!",
            hashed_password,
        )
        is False
    )


def test_create_and_decode_access_token():
    token = create_access_token(
        user_id=123,
        role="vendor",
    )

    token_data = decode_access_token(token)

    assert token_data is not None
    assert token_data["sub"] == "123"
    assert token_data["role"] == "vendor"
    assert token_data["type"] == "access"


def test_create_and_decode_refresh_token():
    token = create_refresh_token(
        user_id=456,
        role="client",
    )

    token_data = decode_refresh_token(token)

    assert token_data is not None
    assert token_data["sub"] == "456"
    assert token_data["role"] == "client"
    assert token_data["type"] == "refresh"


def test_access_decoder_rejects_refresh_token():
    refresh_token = create_refresh_token(
        user_id=123,
        role="vendor",
    )

    assert decode_access_token(refresh_token) is None


def test_refresh_decoder_rejects_access_token():
    access_token = create_access_token(
        user_id=123,
        role="vendor",
    )

    assert decode_refresh_token(access_token) is None


def test_invalid_access_token_returns_none():
    assert decode_access_token("not-a-valid-token") is None


def test_invalid_refresh_token_returns_none():
    assert decode_refresh_token("not-a-valid-token") is None