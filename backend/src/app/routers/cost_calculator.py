from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db

from app.schemas.cost_calculator import (
    CostCalculatorCreate,
    CostCalculatorResponse,
    PrinterCreate,
    PrinterResponse,
    MaterialCreate,
    MaterialResponse,
    JobDetailsCreate,
    JobDetailsResponse,
    BusinessCreate,
    BusinessResponse,
)

from app.services.cost_calculator import (
    calculate_cost,
    submit_printer_info,
    submit_material_info,
    submit_job_details,
    submit_business_info,
)

# Creates the router that stores the cost-calculator endpoints.
router = APIRouter()

#Calculate the cost 
@router.post("/cost-calculator", response_model=CostCalculatorResponse,)
def calculate_printing_cost(
    calculator_in: CostCalculatorCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        calculation = calculate_cost(
            db=db,
            calculator_in=calculator_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "summary_breakdown": calculation["summary_breakdown"],
            "cost_breakdown": calculation["cost_breakdown"],
            "quote_recommendation": calculation["quote_recommendation"],
            "margin_sensitivity": calculation["margin_sensitivity"],
        }
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid cost-calculator data",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Input printer data for calculation
@router.post("/cost-calculator/printer", response_model=PrinterResponse)
def submit_printer(
    printer_in: PrinterCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        printer = submit_printer_info(
            db=db,
            printer_in=printer_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "printer": printer,
        }
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid printer information",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Input material data for calculation
@router.post("/cost-calculator/material", response_model=MaterialResponse)
def submit_material(
    material_in: MaterialCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        material = submit_material_info(
            db=db,
            material_in=material_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "material": material,
        }
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid material information",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Input job details for calculation
@router.post("/cost-calculator/job-details", response_model=JobDetailsResponse)
def submit_job_information(
    job_details_in: JobDetailsCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):    
    try:
        job_details = submit_job_details(
            db=db,
            job_details_in=job_details_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "job_details": job_details,
        }
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid job-details information",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )
    
#Input business details for calculation
@router.post("/cost-calculator/business", response_model=BusinessResponse)
def submit_business_information(
    business_in: BusinessCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        business = submit_business_info(
            db=db,
            business_in=business_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "business": business,
        }
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid business information",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )