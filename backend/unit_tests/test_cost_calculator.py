import pytest
from app.services.cost_calculator import calculate_cost
from app.schemas.cost_calculator import CostCalculatorCreate

PAYLOAD = {
    "printer": {"model_name": "Ender 3", "power_consumption_watts": 200,
                "number_of_printers": 1, "overhead_rate": 0},
    "material": {"material_type": "PLA", "cost_per_gram_or_ml": 0.02,
                 "estimated_weight_grams": 100},
    "job_details": {"estimated_print_time_hours": 5, "infill_percentage": 20},
    "business": {"electricity_rate": 0.15, "labor_hours": 1, "labor_rate": 20,
                 "target_profit_margin": 100},
}
# Worked out by hand:
#   material    = 0.02 * 100              = 2.00
#   electricity = 200W * 5h / 1000 * 0.15 = 0.15
#   labor       = 1h * 20                 = 20.00
#   total       = 22.15      price @100% margin = 44.30


# ---- unit test: calls the function directly, no web server involved ----
def test_calculate_cost_math():
    result = calculate_cost(CostCalculatorCreate(**PAYLOAD))
    assert result["cost_breakdown"]["material_cost"] == pytest.approx(2.00)
    assert result["cost_breakdown"]["electricity_cost"] == pytest.approx(0.15)
    assert result["cost_breakdown"]["labor_cost"] == pytest.approx(20.00)
    assert result["summary_breakdown"]["total_cost"] == pytest.approx(22.15)
    assert result["summary_breakdown"]["recommended_price"] == pytest.approx(44.30)


# ---- endpoint tests ----
def test_cost_calculator_requires_login(client):
    assert client.post("/api/cost-calculator", json=PAYLOAD).status_code in (401, 403)


def test_cost_calculator_endpoint(client, vendor):
    _, headers = vendor
    r = client.post("/api/cost-calculator", json=PAYLOAD, headers=headers)
    assert r.status_code == 200
    assert r.json()["success"] is True
    assert r.json()["summary_breakdown"]["total_cost"] == pytest.approx(22.15)


def test_cost_calculator_rejects_zero_weight(client, vendor):
    _, headers = vendor
    bad = {**PAYLOAD, "material": {**PAYLOAD["material"], "estimated_weight_grams": 0}}
    assert client.post("/api/cost-calculator", json=bad, headers=headers).status_code == 422
