BUILD = {
    "printer_id": 1, "config_name": "Fast draft", "layer_height": 0.3,
    "infill_percentage": 15, "print_speed": 80, "build_cost": 4.5,
}


def test_requires_login(client):
    assert client.get("/api/saved-builds").status_code in (401, 403)


def test_create_build(client, vendor):
    user, headers = vendor
    r = client.post("/api/saved-builds", json=BUILD, headers=headers)
    assert r.status_code == 201
    body = r.json()
    assert body["config_name"] == "Fast draft"
    assert body["vendor_id"] == user["id"]
    assert body["number_of_times_built"] == 0


def test_create_build_invalid_infill_returns_422(client, vendor):
    _, headers = vendor
    r = client.post("/api/saved-builds", json={**BUILD, "infill_percentage": 150}, headers=headers)
    assert r.status_code == 422


def test_list_and_get_build(client, vendor):
    _, headers = vendor
    build_id = client.post("/api/saved-builds", json=BUILD, headers=headers).json()["id"]

    r = client.get("/api/saved-builds", headers=headers)
    assert r.status_code == 200 and len(r.json()) == 1

    r = client.get(f"/api/saved-builds/{build_id}", headers=headers)
    assert r.status_code == 200 and r.json()["id"] == build_id


def test_get_missing_build_returns_404(client, vendor):
    _, headers = vendor
    assert client.get("/api/saved-builds/9999", headers=headers).status_code == 404


def test_update_build(client, vendor):
    _, headers = vendor
    build_id = client.post("/api/saved-builds", json=BUILD, headers=headers).json()["id"]
    r = client.put(f"/api/saved-builds/{build_id}", json={"print_speed": 120}, headers=headers)
    assert r.status_code == 200
    assert r.json()["print_speed"] == 120
    assert r.json()["config_name"] == "Fast draft"   # untouched fields stay


def test_update_missing_build_returns_404(client, vendor):
    _, headers = vendor
    assert client.put("/api/saved-builds/9999", json={"print_speed": 1}, headers=headers).status_code == 404


def test_delete_build(client, vendor):
    _, headers = vendor
    build_id = client.post("/api/saved-builds", json=BUILD, headers=headers).json()["id"]
    assert client.delete(f"/api/saved-builds/{build_id}", headers=headers).json() == {"success": True}
    assert client.get(f"/api/saved-builds/{build_id}", headers=headers).status_code == 404


# This one documents a SECURITY gap: any logged-in user can see/delete anyone's builds.
def test_other_vendor_should_not_see_my_builds(client, vendor, other_vendor):
    _, mine = vendor
    _, theirs = other_vendor
    client.post("/api/saved-builds", json=BUILD, headers=mine)
    assert client.get("/api/saved-builds", headers=theirs).json() == []
