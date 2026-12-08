from uuid import uuid4


def create_authenticated_user(client, role):
    username = f"message_{role}_{uuid4().hex[:8]}"
    password = "TestPassword123!"

    register_response = client.post(
        "/api/users",
        json={
            "username": username,
            "email": f"{username}@example.com",
            "password": password,
            "role": role,
        },
    )

    assert register_response.status_code == 200

    login_response = client.post(
        "/api/auth/login",
        json={
            "username_or_email": username,
            "password": password,
        },
    )

    assert login_response.status_code == 200

    return {
        "id": register_response.json()["id"],
        "headers": {
            "Authorization": (
                f"Bearer {login_response.json()['access_token']}"
            )
        },
    }


def test_send_message(client, monkeypatch):
    sender = create_authenticated_user(client, "client")
    recipient = create_authenticated_user(client, "vendor")

    monkeypatch.setattr(
        "app.routers.messages.send_email",
        lambda *args, **kwargs: None,
    )

    response = client.post(
        "/api/messages",
        headers=sender["headers"],
        json={
            "recipient_id": recipient["id"],
            "message_text": "Hello from pytest.",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["sender_id"] == sender["id"]
    assert data["recipient_id"] == recipient["id"]
    assert data["message_text"] == "Hello from pytest."


def test_get_messages(client, monkeypatch):
    sender = create_authenticated_user(client, "client")
    recipient = create_authenticated_user(client, "vendor")

    monkeypatch.setattr(
        "app.routers.messages.send_email",
        lambda *args, **kwargs: None,
    )

    send_response = client.post(
        "/api/messages",
        headers=sender["headers"],
        json={
            "recipient_id": recipient["id"],
            "message_text": "Message for retrieval.",
        },
    )

    assert send_response.status_code == 201

    response = client.get(
        "/api/messages",
        headers=recipient["headers"],
    )

    assert response.status_code == 200

    messages = response.json()

    assert any(
        message["message_text"] == "Message for retrieval."
        for message in messages
    )


def test_mark_message_as_read(client, monkeypatch):
    sender = create_authenticated_user(client, "client")
    recipient = create_authenticated_user(client, "vendor")

    monkeypatch.setattr(
        "app.routers.messages.send_email",
        lambda *args, **kwargs: None,
    )

    send_response = client.post(
        "/api/messages",
        headers=sender["headers"],
        json={
            "recipient_id": recipient["id"],
            "message_text": "Message to mark as read.",
        },
    )

    assert send_response.status_code == 201

    message_id = send_response.json()["id"]

    response = client.patch(
        f"/api/messages/{message_id}/read",
        headers=recipient["headers"],
    )

    assert response.status_code == 200
    assert response.json()["read_at"] is not None


def test_marking_missing_message_returns_404(client):
    user = create_authenticated_user(client, "client")

    response = client.patch(
        "/api/messages/999999/read",
        headers=user["headers"],
    )

    assert response.status_code == 404


def test_messages_require_authentication(client):
    response = client.get("/api/messages")

    assert response.status_code in (401, 403)