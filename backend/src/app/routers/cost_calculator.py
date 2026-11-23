from fastapi import APIRouter, Depends, HTTPException

from app.core.dependencies import get_current_user

from app.schemas.cost_calculator import (
    BusinessCreate,
    BusinessResponse,
    CostCalculatorCreate,
    CostCalculatorResponse,
    JobDetailsCreate,
    JobDetailsResponse,
    MaterialCalculation,
    MaterialResponse,
    PrinterCalculation,
    PrinterResponse,
)

from app.services.cost_calculator import (
    calculate_cost,
    submit_business_info,
    submit_job_details,
    submit_material_info,
    submit_printer_info,
)

# Creates the router that stores the cost-calculator endpoints.
router = APIRouter()

#Calculate the cost 
@router.post("/cost-calculator", response_model=CostCalculatorResponse, dependencies=[Depends(get_current_user)])
def calculate_printing_cost(
    calculator_in: CostCalculatorCreate,
):
    try:
        calculation = calculate_cost(calculator_in=calculator_in,)
        return {
            "success": True,
            **calculation,
        }
    
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail="Invalid cost-calculator data",
        ) from error
    

#Input printer data for calculation
@router.post("/cost-calculator/printer", response_model=PrinterResponse, dependencies=[Depends(get_current_user)])
def submit_printer(
    printer_in: PrinterCalculation,
):
    try:
        printer = submit_printer_info(printer_in)

        return {
            "success": True,
            "printer": printer,
        }
    
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail="Invalid printer information",
        ) from error
    

#Input material data for calculation
@router.post("/cost-calculator/material", response_model=MaterialResponse, dependencies=[Depends(get_current_user)])
def submit_material(
    material_in: MaterialCalculation,
):
    try:
        material = submit_material_info(material_in)

        return {
            "success": True,
            "material": material,
        }
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail="Invalid material information",
        ) from error

#Input job details for calculation
@router.post("/cost-calculator/job-details", response_model=JobDetailsResponse, dependencies=[Depends(get_current_user)])
def submit_job_information(
    job_details_in: JobDetailsCreate,
):    
    try:
        job_details = submit_job_details(job_details_in)

        return {
            "success": True,
            "job_details": job_details,
        }
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail="Invalid job-details information",
        ) from error

#Input business details for calculation
@router.post("/cost-calculator/business", response_model=BusinessResponse, dependencies=[Depends(get_current_user)])
def submit_business_information(
    business_in: BusinessCreate,
):
    try:
        business = submit_business_info(business_in)

        return {
            "success": True,
            "business": business,
        }
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail="Invalid business information",
        ) from error