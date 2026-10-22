ITEM = {"job_id": 1}   # SQLite doesn't enforce foreign keys by default, so no real Job needed


def test_requires_login(client):
    assert client.get("/api/print-queue").status_code in (401, 403)


def test_add_queue_item(client, vendor):
    user, headers = vendor
    r = client.post("/api/print-queue", json=ITEM, headers=headers)
    assert r.status_code == 200
    body = r.json()
    assert body["queue_status"] == "Queued"
    assert body["vendor_id"] == user["id"]


def test_add_queue_item_bad_progress_returns_422(client, vendor):
    _, headers = vendor
    r = client.post("/api/print-queue", json={**ITEM, "progress_percentage": 101}, headers=headers)
    assert r.status_code == 422


def test_list_queue(client, vendor):
    _, headers = vendor
    client.post("/api/print-queue", json=ITEM, headers=headers)
    r = client.get("/api/print-queue", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) == 1


def test_update_queue_item(client, vendor):
    _, headers = vendor
    item_id = client.post("/api/print-queue", json=ITEM, headers=headers).json()["id"]
    r = client.put(f"/api/print-queue/{item_id}",
                   json={"queue_status": "Printing", "progress_percentage": 40}, headers=headers)
    assert r.status_code == 200
    assert r.json()["queue_status"] == "Printing"


def test_update_missing_item_returns_404(client, vendor):
    _, headers = vendor
    assert client.put("/api/print-queue/9999", json={"priority": 1}, headers=headers).status_code == 404


def test_delete_queue_item(client, vendor):
    _, headers = vendor
    item_id = client.post("/api/print-queue", json=ITEM, headers=headers).json()["id"]
    assert client.delete(f"/api/print-queue/{item_id}", headers=headers).json() == {"success": True}
    assert client.delete(f"/api/print-queue/{item_id}", headers=headers).status_code == 404
