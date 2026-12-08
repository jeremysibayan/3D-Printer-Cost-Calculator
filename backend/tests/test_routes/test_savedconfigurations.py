from uuid import uuid4


def create_vendor_and_token(client):
    username = f"vendor_{uuid4().hex[:8]}"
    email = f"{username}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/api/users",
        json={
            "username": username,
            "email": email,
            "password": password,
            "role": "vendor",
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

    token = login_response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


def saved_build_payload():
    return {
        "config_name": "Pytest Build",
        "configuration": {
            "printer": {
                "model_name": "Test Printer",
                "power_consumption_watts": 100.0,
                "number_of_printers": 1,
                "overhead_rate": 10.0,
            },
            "material": {
                "material_type": "PLA",
                "cost_per_gram_or_ml": 25.0,
                "estimated_weight_grams": 50.0,
            },
            "job_details": {
                "desired_strength": "standard",
                "infill_percentage": 20,
                "estimated_print_time_hours": 2.0,
                "support_material_grams": 5.0,
                "copy_quantity": 1,
            },
            "business": {
                "electricity_rate": 0.15,
                "labor_hours": 1.0,
                "labor_rate": 20.0,
                "target_profit_margin": 25.0,
            },
        },
        "build_cost": 50.0,
    }


def test_vendor_can_create_saved_build(client):
    headers = create_vendor_and_token(client)

    response = client.post(
        "/api/saved-builds",
        json=saved_build_payload(),
        headers=headers,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["config_name"] == "Pytest Build"
    assert data["configuration"]["printer"]["model_name"] == "Test Printer"


def test_vendor_can_list_saved_builds(client):
    headers = create_vendor_and_token(client)

    create_response = client.post(
        "/api/saved-builds",
        json=saved_build_payload(),
        headers=headers,
    )

    assert create_response.status_code == 201

    response = client.get(
        "/api/saved-builds",
        headers=headers,
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1


def test_saved_builds_require_authentication(client):
    response = client.get("/api/saved-builds")

    assert response.status_code in (401, 403)


def test_client_cannot_access_saved_builds(client):
    username = f"client_{uuid4().hex[:8]}"

    register_response = client.post(
        "/api/users",
        json={
            "username": username,
            "email": f"{username}@example.com",
            "password": "TestPassword123!",
            "role": "client",
        },
    )

    assert register_response.status_code == 200

    login_response = client.post(
        "/api/auth/login",
        json={
            "username_or_email": username,
            "password": "TestPassword123!",
        },
    )

    token = login_response.json()["access_token"]

    response = client.get(
        "/api/saved-builds",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403

def create_saved_build(client, headers):
    response = client.post(
        "/api/saved-builds",
        headers=headers,
        json=saved_build_payload(),
    )

    assert response.status_code == 201
    return response.json()


def test_get_single_saved_build(client):
    headers = create_vendor_and_token(client)
    saved_build = create_saved_build(client, headers)

    response = client.get(
        f"/api/saved-builds/{saved_build['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == saved_build["id"]


def test_load_saved_build(client):
    headers = create_vendor_and_token(client)
    saved_build = create_saved_build(client, headers)

    response = client.post(
        f"/api/saved-builds/{saved_build['id']}/load",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["number_of_times_built"] == 1
    assert response.json()["date_last_used"] is not None


def test_update_saved_build(client):
    headers = create_vendor_and_token(client)
    saved_build = create_saved_build(client, headers)

    response = client.put(
        f"/api/saved-builds/{saved_build['id']}",
        headers=headers,
        json={
            "config_name": "Updated Pytest Build",
            "build_cost": 99.99,
        },
    )

    assert response.status_code == 200
    assert response.json()["config_name"] == "Updated Pytest Build"
    assert response.json()["build_cost"] == 99.99


def test_delete_saved_build(client):
    headers = create_vendor_and_token(client)
    saved_build = create_saved_build(client, headers)

    response = client.delete(
        f"/api/saved-builds/{saved_build['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["success"] is True


def test_missing_saved_build_returns_404(client):
    headers = create_vendor_and_token(client)

    get_response = client.get(
        "/api/saved-builds/999999",
        headers=headers,
    )

    load_response = client.post(
        "/api/saved-builds/999999/load",
        headers=headers,
    )

    update_response = client.put(
        "/api/saved-builds/999999",
        headers=headers,
        json={
            "config_name": "Missing Build",
        },
    )

    delete_response = client.delete(
        "/api/saved-builds/999999",
        headers=headers,
    )

    assert get_response.status_code == 404
    assert load_response.status_code == 404
    assert update_response.status_code == 404
    assert delete_response.status_code == 404