//Responsible for connecting frontend to backend for the cost-calculator
import api from "./api";

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

//Calculate and post cost of print
export const calculateTotalCost = async (costData) => {
  const response = await api.post("/api/cost-calculator", costData, authConfig());
  return response.data;
};

//Send printer information for cost calculation
export const submitPrinterData = async (printerData) => {
  const response = await api.post("/api/cost-calculator/printer", printerData, authConfig());
  return response.data;
};  

//Send material information for cost calculation
export const submitMaterialData = async (materialData) => {
  const response = await api.post("/api/cost-calculator/material", materialData, authConfig());
  return response.data;
};  

//Send job information for cost calculation
export const submitJobData = async (jobData) => {
  const response = await api.post("/api/cost-calculator/job-details", jobData, authConfig());
  return response.data;
};  

//Send business information for cost calculation
export const submitBusinessData = async (businessData) => {
  const response = await api.post("/api/cost-calculator/business", businessData, authConfig());
  return response.data;
};  

