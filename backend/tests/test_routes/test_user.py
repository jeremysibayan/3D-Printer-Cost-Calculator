from uuid import uuid4


def create_test_user(client, role="client"):
    username = f"user_{uuid4().hex[:8]}"
    email = f"{username}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/api/users",
        json={
            "username": username,
            "email": email,
            "password": password,
            "role": role,
        },
    )

    return username, email, register_response


def create_authenticated_user(client, role="client"):
    username, email, register_response = create_test_user(
        client,
        role,
    )

    assert register_response.status_code == 200

    login_response = client.post(
        "/api/auth/login",
        json={
            "username_or_email": username,
            "password": "TestPassword123!",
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


def test_register_user(client):
    username, email, response = create_test_user(client)

    assert response.status_code == 200

    data = response.json()

    assert data["username"] == username
    assert data["email"] == email
    assert "password" not in data
    assert "password_hash" not in data


def test_login_user(client):
    username, email, registration_response = create_test_user(
        client
    )

    assert registration_response.status_code == 200

    response = client.post(
        "/api/auth/login",
        json={
            "username_or_email": username,
            "password": "TestPassword123!",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["access_token"]
    assert data["refresh_token"]
    assert data["token_type"] == "bearer"
    assert data["role"] == "client"


def test_login_with_invalid_password(client):
    username, email, registration_response = create_test_user(
        client
    )

    assert registration_response.status_code == 200

    response = client.post(
        "/api/auth/login",
        json={
            "username_or_email": username,
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401


def test_protected_route_requires_authentication(client):
    response = client.get("/api/users/me")

    assert response.status_code in (401, 403)


def test_duplicate_registration_returns_conflict(client):
    username = f"duplicate_{uuid4().hex[:8]}"

    payload = {
        "username": username,
        "email": f"{username}@example.com",
        "password": "TestPassword123!",
        "role": "client",
    }

    first_response = client.post(
        "/api/users",
        json=payload,
    )

    second_response = client.post(
        "/api/users",
        json=payload,
    )

    assert first_response.status_code == 200
    assert second_response.status_code == 409


def test_current_user_endpoint(client):
    user = create_authenticated_user(client)

    response = client.get(
        "/api/users/me",
        headers=user["headers"],
    )

    assert response.status_code == 200
    assert response.json()["id"] == user["id"]


def test_user_can_update_own_profile(client):
    user = create_authenticated_user(client)

    response = client.put(
        f"/api/users/{user['id']}",
        headers=user["headers"],
        json={
            "biography": "Updated through pytest.",
        },
    )

    assert response.status_code == 200
    assert (
        response.json()["biography"]
        == "Updated through pytest."
    )


def test_user_cannot_update_another_profile(client):
    user = create_authenticated_user(client)
    other_user = create_authenticated_user(client)

    response = client.put(
        f"/api/users/{other_user['id']}",
        headers=user["headers"],
        json={
            "biography": "Unauthorized update.",
        },
    )

    assert response.status_code == 403


def test_user_cannot_delete_another_profile(client):
    user = create_authenticated_user(client)
    other_user = create_authenticated_user(client)

    response = client.delete(
        f"/api/users/{other_user['id']}",
        headers=user["headers"],
    )

    assert response.status_code == 403


def test_user_can_delete_own_profile(client):
    user = create_authenticated_user(client)

    response = client.delete(
        f"/api/users/{user['id']}",
        headers=user["headers"],
    )

    assert response.status_code == 200


def test_invalid_refresh_token_returns_unauthorized(client):
    response = client.post(
        "/api/auth/refresh",
        json={
            "refresh_token": "invalid-refresh-token",
        },
    )

    assert response.status_code == 401


def test_refresh_token_returns_new_access_token(client):
    username, email, register_response = create_test_user(
        client
    )

    assert register_response.status_code == 200

    login_response = client.post(
        "/api/auth/login",
        json={
            "username_or_email": username,
            "password": "TestPassword123!",
        },
    )

    assert login_response.status_code == 200

    response = client.post(
        "/api/auth/refresh",
        json={
            "refresh_token": login_response.json()["refresh_token"],
        },
    )

    assert response.status_code == 200
    assert response.json()["access_token"]
    assert response.json()["refresh_token"]


def test_profile_picture_rejects_invalid_file_type(client):
    user = create_authenticated_user(client)

    response = client.put(
        "/api/users/me/profile-picture",
        headers=user["headers"],
        files={
            "image": (
                "test.txt",
                b"not an image",
                "text/plain",
            )
        },
    )

    assert response.status_code == 400
    assert "Only JPG, PNG, and WEBP" in response.json()["detail"]


def test_profile_picture_accepts_png(
    client,
    monkeypatch,
    tmp_path,
):
    user = create_authenticated_user(client)

    monkeypatch.setattr(
        "app.routers.user.UPLOAD_DIR",
        tmp_path,
    )

    response = client.put(
        "/api/users/me/profile-picture",
        headers=user["headers"],
        files={
            "image": (
                "test.png",
                b"fake png data",
                "image/png",
            )
        },
    )

    assert response.status_code == 200
    assert response.json()["profile_image_url"] is not None
    assert len(list(tmp_path.iterdir())) == 1