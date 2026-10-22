"""
conftest.py = shared setup that pytest loads automatically.
Anything defined here with @pytest.fixture can be used by ANY test file
just by naming it as a function argument.
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app


@pytest.fixture()
def client():
    """A fake browser/Postman that talks to your API using a BRAND NEW
    in-memory database for every test (so tests never touch printcost.db
    and never affect each other)."""
    engine = create_engine(
        "sqlite://",                      # in-memory database
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,             # keep one shared connection
    )
    Base.metadata.create_all(bind=engine)
    TestSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_get_db():
        db = TestSession()
        try:
            yield db
        finally:
            db.close()

    # Tell FastAPI: "whenever a route asks for get_db, use the test one"
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


# ---------- helpers ----------
PASSWORD = "password123"


def register_and_login(client, username, role="vendor"):
    """Create a user, log in, and return (user_json, auth_headers)."""
    r = client.post("/api/users", json={
        "username": username,
        "email": f"{username}@example.com",
        "password": PASSWORD,
        "role": role,
    })
    assert r.status_code == 200, r.text
    user = r.json()

    r = client.post("/api/auth/login", json={
        "username_or_email": username,
        "password": PASSWORD,
    })
    assert r.status_code == 200, r.text
    headers = {"Authorization": f"Bearer {r.json()['access_token']}"}
    return user, headers


@pytest.fixture()
def vendor(client):
    return register_and_login(client, "vendor1", "vendor")


@pytest.fixture()
def other_vendor(client):
    return register_and_login(client, "vendor2", "vendor")
