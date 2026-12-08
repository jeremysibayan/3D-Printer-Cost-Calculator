from sqlalchemy import text


def test_api_starts(client):
    response = client.get("/")

    assert response.status_code == 200


def test_uses_test_database(test_database_engine):
    with test_database_engine.connect() as connection:
        database_name = connection.execute(
            text("SELECT current_database()")
        ).scalar_one()

    assert database_name == "printcost_test_db"