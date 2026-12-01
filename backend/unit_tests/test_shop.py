LISTING = {
    "post_type": "product", "title": "Dragon figurine", "description": "Articulated dragon",
    "material_type": "PLA", "base_price": 25.0, "category": "toys",
    "estimated_delivery_days": 5,
}


def test_create_listing(client, vendor):
    user, headers = vendor
    r = client.post("/api/shop", json=LISTING, headers=headers)
    assert r.status_code == 201
    assert r.json()["vendor_id"] == user["id"]


def test_create_listing_requires_login(client):
    assert client.post("/api/shop", json=LISTING).status_code in (401, 403)


def test_create_listing_negative_price_returns_422(client, vendor):
    _, headers = vendor
    assert client.post("/api/shop", json={**LISTING, "base_price": -1}, headers=headers).status_code == 422


def test_get_all_listings_without_filters(client, vendor):
    _, headers = vendor
    client.post("/api/shop", json=LISTING, headers=headers)
    r = client.get("/api/shop")
    assert r.status_code == 200
    assert len(r.json()) == 0


def test_filter_by_material_type(client, vendor):
    _, headers = vendor
    client.post("/api/shop", json=LISTING, headers=headers)
    client.post("/api/shop", json={**LISTING, "title": "Vase", "material_type": "PETG"}, headers=headers)
    r = client.get("/api/shop", params={"material_type": "PETG"})
    assert [p["title"] for p in r.json()] == ["Vase"]


def test_filter_by_invalid_material_returns_400(client):
    assert client.get("/api/shop", params={"material_type": "WOOD"}).status_code == 400


def test_get_listing_and_404(client, vendor):
    _, headers = vendor
    listing_id = client.post("/api/shop", json=LISTING, headers=headers).json()["id"]
    assert client.get(f"/api/shop/{listing_id}").status_code == 200
    assert client.get("/api/shop/9999").status_code == 404


def test_update_own_listing(client, vendor):
    _, headers = vendor
    listing_id = client.post("/api/shop", json=LISTING, headers=headers).json()["id"]
    r = client.put(f"/api/shop/{listing_id}", json={"base_price": 30.0}, headers=headers)
    assert r.status_code == 200
    assert r.json()["base_price"] == 30.0


def test_cannot_delete_someone_elses_listing(client, vendor, other_vendor):
    _, mine = vendor
    _, theirs = other_vendor
    listing_id = client.post("/api/shop", json=LISTING, headers=mine).json()["id"]
    assert client.delete(f"/api/shop/{listing_id}", headers=theirs).status_code == 403


def test_delete_own_listing(client, vendor):
    _, headers = vendor
    listing_id = client.post("/api/shop", json=LISTING, headers=headers).json()["id"]
    assert client.delete(f"/api/shop/{listing_id}", headers=headers).json() == {"success": True}
    assert client.get(f"/api/shop/{listing_id}").status_code == 404
