import json
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
USER_AGENT = "3D_Printer_Cost_Calculator_Printcost"


def geocode_address(
    street: str,
    city: str,
    state: str,
    zip_code: str,
    country: str = "US",
    timeout: float = 5.0,
) -> tuple[float | None, float | None]:
    # Convert a structured address into (latitude, longitude), or (None, None) on failure.
    query_parts = [part.strip() for part in (street, city, state, zip_code, country) if part and part.strip()]
    if not query_parts:
        return None, None

    params = urlencode({
        "q": ", ".join(query_parts),
        "format": "json",
        "limit": 1,
    })
    url = f"{NOMINATIM_URL}?{params}"

    request = Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        },
    )


    try:
        with urlopen(request, timeout=timeout) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except (URLError, TimeoutError, json.JSONDecodeError, OSError):
        # Network unavailable, timed out, or unexpected response
        return None, None

    if not payload or not isinstance(payload, list):
        return None, None

    first_result = payload[0]
    try:
        lat = float(first_result["lat"])
        lon = float(first_result["lon"])
    except (KeyError, TypeError, ValueError):
        return None, None

    return lat, lon