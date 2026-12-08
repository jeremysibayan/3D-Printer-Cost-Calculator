from app.schemas.cost_calculator import (
    BusinessCreate,
    CostCalculatorCreate,
    JobDetailsCreate,
    MaterialCalculation,
    PrinterCalculation,
)
from app.services.cost_calculator import (
    calculate_cost,
    submit_business_info,
    submit_job_details,
    submit_material_info,
    submit_printer_info,
)
from app.models.material import MaterialType


def calculator_input():
    return CostCalculatorCreate(
        printer=PrinterCalculation(
            model_name="Test Printer",
            power_consumption_watts=100,
            number_of_printers=2,
            overhead_rate=10,
        ),
        material=MaterialCalculation(
            material_type=MaterialType.PLA,
            cost_per_gram_or_ml=20,
            estimated_weight_grams=100,
        ),
        job_details=JobDetailsCreate(
            desired_strength="standard",
            infill_percentage=20,
            estimated_print_time_hours=3,
            support_material_grams=10,
            copy_quantity=2,
        ),
        business=BusinessCreate(
            electricity_rate=0.20,
            labor_hours=2,
            labor_rate=25,
            target_profit_margin=20,
        ),
    )


def test_calculate_cost_returns_breakdowns():
    result = calculate_cost(calculator_input())

    assert "summary_breakdown" in result
    assert "cost_breakdown" in result
    assert "quote_recommendation" in result
    assert "margin_sensitivity" in result


def test_calculate_cost_calculates_expected_values():
    result = calculate_cost(calculator_input())

    # Material: (20 / 1000) * (100 + 10) * 2 = 4.40
    assert result["cost_breakdown"]["material_cost"] == 4.40

    # Electricity: 100 * 2 * 3 / 1000 * 0.20 = 0.12
    assert result["cost_breakdown"]["electricity_cost"] == 0.12

    # Labor: 2 * 25 = 50
    assert result["cost_breakdown"]["labor_cost"] == 50.00

    assert result["summary_breakdown"]["total_cost"] == 59.97
    assert result["summary_breakdown"]["recommended_price"] == 71.97
    assert (
        result["quote_recommendation"]["profit_margin_percent"]
        == 20
    )


def test_submit_printer_info_returns_input():
    printer = calculator_input().printer

    assert submit_printer_info(printer) is printer


def test_submit_material_info_returns_input():
    material = calculator_input().material

    assert submit_material_info(material) is material


def test_submit_job_details_returns_input():
    job_details = calculator_input().job_details

    assert submit_job_details(job_details) is job_details


def test_submit_business_info_returns_input():
    business = calculator_input().business

    assert submit_business_info(business) is business