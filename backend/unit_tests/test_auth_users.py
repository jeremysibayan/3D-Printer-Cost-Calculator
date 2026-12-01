from conftest import PASSWORD, register_and_login


def test_root_is_running(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json() == {"message": "PrintCost API is running"}


def test_register_user_success(client):
    r = client.post("/api/users", json={
        "username": "alice", "email": "alice@example.com",
        "password": PASSWORD, "role": "client",
    })
    assert r.status_code == 200
    body = r.json()
    assert body["username"] == "alice"
    assert "password" not in body and "password_hash" not in body  # never leak!


def test_register_duplicate_returns_409(client):
    payload = {"username": "alice", "email": "alice@example.com",
               "password": PASSWORD, "role": "client"}
    assert client.post("/api/users", json=payload).status_code == 200
    assert client.post("/api/users", json=payload).status_code == 409


def test_register_short_password_returns_422(client):
    r = client.post("/api/users", json={
        "username": "bob", "email": "bob@example.com",
        "password": "short", "role": "client",
    })
    assert r.status_code == 422   # FastAPI/Pydantic validation error


def test_login_with_username_and_with_email(client):
    register_and_login(client, "carol", "client")
    r = client.post("/api/auth/login",
                    json={"username_or_email": "carol@example.com", "password": PASSWORD})
    assert r.status_code == 200
    assert r.json()["token_type"] == "bearer"


def test_login_wrong_password_returns_401(client):
    register_and_login(client, "carol", "client")
    r = client.post("/api/auth/login",
                    json={"username_or_email": "carol", "password": "wrongpass"})
    assert r.status_code == 401


def test_me_requires_token(client):
    r = client.get("/api/users/me")
    assert r.status_code in (401, 403)   # depends on FastAPI version


def test_me_with_token(client, vendor):
    user, headers = vendor
    r = client.get("/api/users/me", headers=headers)
    assert r.status_code == 200
    assert r.json()["id"] == user["id"]


def test_bad_token_rejected(client):
    r = client.get("/api/users/me", headers={"Authorization": "Bearer not-a-real-token"})
    assert r.status_code == 401


def test_update_own_profile(client, vendor):
    user, headers = vendor
    r = client.put(f"/api/users/{user['id']}", headers=headers,
                   json={"biography": "I print things"})
    assert r.status_code == 200
    assert r.json()["biography"] == "I print things"


def test_cannot_update_someone_else(client, vendor, other_vendor):
    _, headers = vendor
    other, _ = other_vendor
    r = client.put(f"/api/users/{other['id']}", headers=headers,
                   json={"biography": "hacked"})
    assert r.status_code == 403


def test_delete_own_account(client, vendor):
    user, headers = vendor
    assert client.delete(f"/api/users/{user['id']}", headers=headers).status_code == 200
