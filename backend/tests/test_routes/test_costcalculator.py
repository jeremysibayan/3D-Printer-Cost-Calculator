from uuid import uuid4


def vendor_headers(client):
    username = f"calculator_vendor_{uuid4().hex[:8]}"
    password = "TestPassword123!"

    register_response = client.post(
        "/api/users",
        json={
            "username": username,
            "email": f"{username}@example.com",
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

    return {
        "Authorization": (
            f"Bearer {login_response.json()['access_token']}"
        )
    }


def test_submit_printer_information(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/cost-calculator/printer",
        headers=headers,
        json={
            "model_name": "Test Printer",
            "power_consumption_watts": 100,
            "number_of_printers": 1,
            "overhead_rate": 10,
        },
    )

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["printer"]["model_name"] == "Test Printer"


def test_submit_material_information(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/cost-calculator/material",
        headers=headers,
        json={
            "material_type": "PLA",
            "cost_per_gram_or_ml": 25,
            "estimated_weight_grams": 50,
        },
    )

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["material"]["material_type"] == "PLA"


def test_submit_job_details(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/cost-calculator/job-details",
        headers=headers,
        json={
            "desired_strength": "standard",
            "infill_percentage": 20,
            "estimated_print_time_hours": 2,
            "support_material_grams": 5,
            "copy_quantity": 1,
        },
    )

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert (
        response.json()["job_details"]["infill_percentage"]
        == 20
    )


def test_submit_business_information(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/cost-calculator/business",
        headers=headers,
        json={
            "electricity_rate": 0.15,
            "labor_hours": 1,
            "labor_rate": 20,
            "target_profit_margin": 25,
        },
    )

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert (
        response.json()["business"]["target_profit_margin"]
        == 25
    )


def test_cost_calculator_requires_vendor_authentication(client):
    response = client.post(
        "/api/cost-calculator/printer",
        json={
            "model_name": "Unauthorized Printer",
            "power_consumption_watts": 100,
            "number_of_printers": 1,
            "overhead_rate": 10,
        },
    )

    assert response.status_code in (401, 403)


def test_cost_calculator_rejects_invalid_printer_data(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/cost-calculator/printer",
        headers=headers,
        json={
            "model_name": "",
            "power_consumption_watts": -1,
            "number_of_printers": 0,
            "overhead_rate": 101,
        },
    )

    assert response.status_code == 422