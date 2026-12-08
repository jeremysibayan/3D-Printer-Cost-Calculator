import json
from urllib.error import URLError
from unittest.mock import patch

from app.services.geocoding import geocode_address


class FakeResponse:
    def __init__(self, payload):
        self.payload = payload

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return False

    def read(self):
        return json.dumps(self.payload).encode("utf-8")


def test_empty_address_returns_none_coordinates():
    result = geocode_address(
        street="",
        city="",
        state="",
        zip_code="",
        country="",
    )

    assert result == (None, None)


@patch(
    "app.services.geocoding.urlopen",
    return_value=FakeResponse(
        [
            {
                "lat": "34.0522",
                "lon": "-118.2437",
            }
        ]
    ),
)
def test_geocode_address_returns_coordinates(mock_urlopen):
    result = geocode_address(
        street="123 Main Street",
        city="Los Angeles",
        state="CA",
        zip_code="90001",
    )

    assert result == (34.0522, -118.2437)
    mock_urlopen.assert_called_once()


@patch(
    "app.services.geocoding.urlopen",
    return_value=FakeResponse([]),
)
def test_geocode_address_returns_none_when_no_result(mock_urlopen):
    result = geocode_address(
        street="Unknown Street",
        city="Unknown City",
        state="XX",
        zip_code="00000",
    )

    assert result == (None, None)


@patch(
    "app.services.geocoding.urlopen",
    side_effect=URLError("Network unavailable"),
)
def test_geocode_address_handles_network_error(mock_urlopen):
    result = geocode_address(
        street="123 Main Street",
        city="Los Angeles",
        state="CA",
        zip_code="90001",
    )

    assert result == (None, None)


@patch(
    "app.services.geocoding.urlopen",
    return_value=FakeResponse(
        [
            {
                "lat": "not-a-number",
                "lon": "-118.2437",
            }
        ]
    ),
)
def test_geocode_address_handles_invalid_coordinates(mock_urlopen):
    result = geocode_address(
        street="123 Main Street",
        city="Los Angeles",
        state="CA",
        zip_code="90001",
    )

    assert result == (None, None)