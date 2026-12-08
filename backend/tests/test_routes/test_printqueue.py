from uuid import uuid4

from app.crud.job import create_job
from app.crud.material import create_material
from app.crud.printer import create_printer
from app.crud.user import create_user
from app.models.job import JobStatus
from app.models.material import MaterialType
from app.models.user import UserRole
from app.schemas.job import JobCreate
from app.schemas.material import MaterialCreate
from app.schemas.printer import PrinterCreate
from app.schemas.user import UserCreate

def create_vendor_with_job(client, db_session):
    username = f"queue_success_{uuid4().hex[:8]}"
    password = "TestPassword123!"

    vendor = create_user(
        db_session,
        UserCreate(
            username=username,
            email=f"{username}@example.com",
            password=password,
            role=UserRole.VENDOR,
        ),
    )

    printer = create_printer(
        db_session,
        vendor.id,
        PrinterCreate(
            model_name="Queue Route Printer",
            power_consumption_watts=100,
            nozzle_diameter=0.4,
            max_print_speed=150,
        ),
    )

    material = create_material(
        db_session,
        vendor.id,
        MaterialCreate(
            material_type=MaterialType.PLA,
            cost_per_gram_or_ml=25,
        ),
    )

    job = create_job(
        db_session,
        vendor.id,
        JobCreate(
            printer_id=printer.id,
            material_id=material.id,
            filament_weight_grams=50,
            print_time_hours=2,
            material_cost=10,
            electricity_cost=2,
            labor_cost=20,
            overhead_cost=5,
            total_cost=37,
            recommended_quote_price=50,
            final_quoted_price=50,
            status=JobStatus.DRAFT,
        ),
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "username_or_email": username,
            "password": password,
        },
    )

    return job, {
        "Authorization": (
            f"Bearer {login_response.json()['access_token']}"
        )
    }

def test_vendor_can_create_queue_item(client, db_session):
    job, headers = create_vendor_with_job(
        client,
        db_session,
    )

    response = client.post(
        "/api/print-queue",
        headers=headers,
        json={
            "job_id": job.id,
            "queue_status": "Queued",
            "progress_percentage": 0,
            "priority": 0,
        },
    )

    assert response.status_code == 201
    assert response.json()["job_id"] == job.id


def test_vendor_can_update_queue_item(client, db_session):
    job, headers = create_vendor_with_job(
        client,
        db_session,
    )

    create_response = client.post(
        "/api/print-queue",
        headers=headers,
        json={
            "job_id": job.id,
            "queue_status": "Queued",
            "progress_percentage": 0,
            "priority": 0,
        },
    )

    queue_item_id = create_response.json()["id"]

    response = client.put(
        f"/api/print-queue/{queue_item_id}",
        headers=headers,
        json={
            "queue_status": "Printing",
            "progress_percentage": 50,
            "priority": 1,
        },
    )

    assert response.status_code == 200
    assert response.json()["queue_status"] == "Printing"
    assert response.json()["progress_percentage"] == 50


def test_vendor_can_delete_queue_item(client, db_session):
    job, headers = create_vendor_with_job(
        client,
        db_session,
    )

    create_response = client.post(
        "/api/print-queue",
        headers=headers,
        json={
            "job_id": job.id,
            "queue_status": "Queued",
            "progress_percentage": 0,
            "priority": 0,
        },
    )

    queue_item_id = create_response.json()["id"]

    response = client.delete(
        f"/api/print-queue/{queue_item_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["success"] is True

def vendor_headers(client):
    username = f"queue_route_vendor_{uuid4().hex[:8]}"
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


def test_print_queue_requires_authentication(client):
    response = client.get("/api/print-queue")

    assert response.status_code in (401, 403)


def test_vendor_can_get_empty_print_queue(client):
    headers = vendor_headers(client)

    response = client.get(
        "/api/print-queue",
        headers=headers,
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_print_queue_rejects_missing_job_or_request(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/print-queue",
        headers=headers,
        json={
            "queue_status": "Queued",
            "progress_percentage": 0,
            "priority": 0,
        },
    )

    assert response.status_code == 422


def test_print_queue_rejects_invalid_progress(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/print-queue",
        headers=headers,
        json={
            "job_id": 999999,
            "queue_status": "Queued",
            "progress_percentage": 101,
            "priority": 0,
        },
    )

    assert response.status_code == 422


def test_print_queue_update_requires_vendor_authentication(client):
    response = client.put(
        "/api/print-queue/999999",
        json={
            "progress_percentage": 50,
        },
    )

    assert response.status_code in (401, 403)


def test_print_queue_delete_missing_item_returns_not_found(
    client,
):
    headers = vendor_headers(client)

    response = client.delete(
        "/api/print-queue/999999",
        headers=headers,
    )

    assert response.status_code == 404