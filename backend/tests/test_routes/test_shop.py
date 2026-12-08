from uuid import uuid4


def vendor_headers(client):
    username = f"shop_vendor_{uuid4().hex[:8]}"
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

def test_get_shop_listings(client):
    response = client.get("/api/shop")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_shop_filter_rejects_invalid_material(client):
    response = client.get(
        "/api/shop",
        params={"material_type": "InvalidMaterial"},
    )

    assert response.status_code == 400
    assert "Invalid material type" in response.json()["detail"]


def test_get_missing_shop_listing(client):
    response = client.get("/api/shop/999999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Shop listing not found"


def test_shop_listing_filters_accept_valid_parameters(client):
    response = client.get(
        "/api/shop",
        params={
            "title": "test",
            "material_type": "PLA",
            "category": "Models",
        },
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_vendor_listing_creation_requires_authentication(client):
    response = client.post(
        "/api/shop",
        data={
            "title": "Unauthorized Listing",
            "description": "This should not be created.",
            "material_type": "PLA",
            "base_price": "25",
            "category": "Models",
        },
    )

    assert response.status_code in (401, 403)


def test_vendor_update_requires_authentication(client):
    response = client.put(
        "/api/shop/999999",
        json={
            "title": "Updated Listing",
        },
    )

    assert response.status_code in (401, 403)


def test_vendor_delete_requires_authentication(client):
    response = client.delete("/api/shop/999999")

    assert response.status_code in (401, 403)

def test_vendor_can_create_listing(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/shop",
        headers=headers,
        data={
            "title": "Pytest Listing",
            "description": "A listing created during testing.",
            "material_type": "PLA",
            "base_price": "35.00",
            "category": "Models",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Pytest Listing"
    assert data["material_type"] == "PLA"
    assert data["base_price"] == 35.0


def test_vendor_can_update_listing(client):
    headers = vendor_headers(client)

    create_response = client.post(
        "/api/shop",
        headers=headers,
        data={
            "title": "Listing Before Update",
            "description": "Original description.",
            "material_type": "PLA",
            "base_price": "25.00",
            "category": "Models",
        },
    )

    assert create_response.status_code == 201
    listing_id = create_response.json()["id"]

    response = client.put(
        f"/api/shop/{listing_id}",
        headers=headers,
        json={
            "title": "Listing After Update",
            "base_price": 45.0,
        },
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Listing After Update"
    assert response.json()["base_price"] == 45.0


def test_vendor_can_delete_listing(client):
    headers = vendor_headers(client)

    create_response = client.post(
        "/api/shop",
        headers=headers,
        data={
            "title": "Listing To Delete",
            "description": "This listing will be deleted.",
            "material_type": "PLA",
            "base_price": "20.00",
            "category": "Models",
        },
    )

    assert create_response.status_code == 201
    listing_id = create_response.json()["id"]

    response = client.delete(
        f"/api/shop/{listing_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["success"] is True


def test_invalid_shop_image_is_rejected(client):
    headers = vendor_headers(client)

    response = client.post(
        "/api/shop",
        headers=headers,
        data={
            "title": "Invalid Image Listing",
            "description": "This should fail.",
            "material_type": "PLA",
            "base_price": "20.00",
            "category": "Models",
        },
        files={
            "image": (
                "test.txt",
                b"not an image",
                "text/plain",
            )
        },
    )

    assert response.status_code == 400

def test_vendor_can_create_listing_with_png(
    client,
    monkeypatch,
    tmp_path,
):
    headers = vendor_headers(client)

    monkeypatch.setattr(
        "app.routers.shop.UPLOAD_DIR",
        tmp_path,
    )

    response = client.post(
        "/api/shop",
        headers=headers,
        data={
            "title": "Image Listing",
            "description": "Listing with an image.",
            "material_type": "PLA",
            "base_price": "35.00",
            "category": "Models",
        },
        files={
            "image": (
                "model.png",
                b"fake png data",
                "image/png",
            )
        },
    )

    assert response.status_code == 201
    assert response.json()["image_url"] is not None
    assert len(list(tmp_path.iterdir())) == 1


def test_shop_rejects_oversized_image(
    client,
    monkeypatch,
    tmp_path,
):
    headers = vendor_headers(client)

    monkeypatch.setattr(
        "app.routers.shop.UPLOAD_DIR",
        tmp_path,
    )

    oversized_data = b"x" * (5 * 1024 * 1024 + 1)

    response = client.post(
        "/api/shop",
        headers=headers,
        data={
            "title": "Oversized Image Listing",
            "description": "This should fail.",
            "material_type": "PLA",
            "base_price": "35.00",
            "category": "Models",
        },
        files={
            "image": (
                "large.png",
                oversized_data,
                "image/png",
            )
        },
    )

    assert response.status_code == 400
    assert "5 MB or smaller" in response.json()["detail"]


def test_vendor_cannot_update_another_vendors_listing(client):
    first_vendor_headers = vendor_headers(client)

    create_response = client.post(
        "/api/shop",
        headers=first_vendor_headers,
        data={
            "title": "Owned Listing",
            "description": "Owned by another vendor.",
            "material_type": "PLA",
            "base_price": "30.00",
            "category": "Models",
        },
    )

    assert create_response.status_code == 201
    listing_id = create_response.json()["id"]

    second_vendor_headers = vendor_headers(client)

    response = client.put(
        f"/api/shop/{listing_id}",
        headers=second_vendor_headers,
        json={
            "title": "Unauthorized Update",
        },
    )

    assert response.status_code == 403


def test_vendor_cannot_delete_another_vendors_listing(client):
    first_vendor_headers = vendor_headers(client)

    create_response = client.post(
        "/api/shop",
        headers=first_vendor_headers,
        data={
            "title": "Protected Listing",
            "description": "It should not be deleted.",
            "material_type": "PLA",
            "base_price": "30.00",
            "category": "Models",
        },
    )

    assert create_response.status_code == 201
    listing_id = create_response.json()["id"]

    second_vendor_headers = vendor_headers(client)

    response = client.delete(
        f"/api/shop/{listing_id}",
        headers=second_vendor_headers,
    )

    assert response.status_code == 403