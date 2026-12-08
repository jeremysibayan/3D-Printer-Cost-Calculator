from app.services.distance import haversine_miles


def test_haversine_returns_none_when_coordinates_are_missing():
    result = haversine_miles(
        34.0,
        None,
        35.0,
        -118.0,
    )

    assert result is None


def test_haversine_same_coordinates_returns_zero():
    result = haversine_miles(
        34.0522,
        -118.2437,
        34.0522,
        -118.2437,
    )

    assert result == 0.0


def test_haversine_calculates_distance():
    result = haversine_miles(
        34.0522,
        -118.2437,
        36.1699,
        -115.1398,
    )

    assert result is not None
    assert 220 <= result <= 230