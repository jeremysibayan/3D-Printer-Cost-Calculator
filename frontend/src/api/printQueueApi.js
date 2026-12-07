//Responsible for connecting frontend to backend for the print queue
import api from "./api";
import { getAuthHeaders } from "./authHeaders";

const authConfig = () => ({
  headers: getAuthHeaders(),
});

//Grab the current user's print queue
export const getPrintQueue = async () => {
  const response = await api.get("/api/print-queue", authConfig());
  return response.data;
};

//Add a build to the print queue
export const addPrintToQueue = async (printData) => {
  const response = await api.post(
    "/api/print-queue",
    printData,
    authConfig()
  );

  return response.data;
};

//Update the queued job's status
export const updateQueuedPrint = async (
  updatedPrintData,
  printId
) => {
  const response = await api.put(
    `/api/print-queue/${printId}`,
    updatedPrintData,
    authConfig()
  );

  return response.data;
};

//Delete a queued build from the backend
export const deleteQueuedPrint = async (printId) => {
  const response = await api.delete(
    `/api/print-queue/${printId}`,
    authConfig()
  );

  return response.data;
};

export const addRequestToQueue = async (requestId) => {
  const response = await api.post(
    `/api/print-queue/from-request/${requestId}`,
    {},
    authConfig()
  );

  return response.data;
};

export const completePaymentAndAddToQueue = async (
  requestId
) => {
  const response = await api.post(
    `/api/print-queue/from-request/${requestId}/payment`,
    {},
    authConfig()
  );

  return response.data;
};