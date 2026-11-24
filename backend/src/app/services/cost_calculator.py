from app.schemas.cost_calculator import (
    BusinessCreate,
    CostCalculatorCreate,
    JobDetailsCreate,
    MaterialCalculation,
    PrinterCalculation,
)


def calculate_cost(calculator_in: CostCalculatorCreate) -> dict:
    printer = calculator_in.printer
    material = calculator_in.material
    job = calculator_in.job_details
    business = calculator_in.business

    material_cost = (
        (material.cost_per_gram_or_ml / 1000)
        * (material.estimated_weight_grams + job.support_material_grams)
        * job.copy_quantity
    )
    electricity_cost = (
        printer.power_consumption_watts
        * printer.number_of_printers
        * job.estimated_print_time_hours
        / 1000
        * business.electricity_rate
    )
    labor_cost = business.labor_hours * business.labor_rate
    subtotal = material_cost + electricity_cost + labor_cost
    overhead_cost = subtotal * (printer.overhead_rate / 100)
    total_cost = subtotal + overhead_cost
    recommended_price = total_cost * (1 + business.target_profit_margin / 100)

    return {
        "summary_breakdown": {
            "total_cost": round(total_cost, 2),
            "recommended_price": round(recommended_price, 2),
        },
        "cost_breakdown": {
            "material_cost": round(material_cost, 2),
            "electricity_cost": round(electricity_cost, 2),
            "labor_cost": round(labor_cost, 2),
            "overhead_cost": round(overhead_cost, 2),
        },
        "quote_recommendation": {
            "recommended_price": round(recommended_price, 2),
            "profit_margin_percent": business.target_profit_margin,
        },
        "margin_sensitivity": {
            "at_10_percent": round(total_cost * 1.10, 2),
            "at_20_percent": round(total_cost * 1.20, 2),
            "at_30_percent": round(total_cost * 1.30, 2),
        },
    }


def submit_printer_info(printer_in: PrinterCalculation) -> PrinterCalculation:
    return printer_in


def submit_material_info(material_in: MaterialCalculation) -> MaterialCalculation:
    return material_in


def submit_job_details(job_details_in: JobDetailsCreate) -> JobDetailsCreate:
    return job_details_in


def submit_business_info(business_in: BusinessCreate) -> BusinessCreate:
    return business_in
