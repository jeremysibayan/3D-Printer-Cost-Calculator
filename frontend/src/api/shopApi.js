//Responsible for connecting frontend to backend for the shop
import api from "./api";
import { getAuthHeaders } from "./authHeaders";

const authConfig = () => {
  const headers = getAuthHeaders();
  return headers ? { headers } : {};
};

//Grab the list of products and commissions 
export const getAllShopList = async () => {
  const headers = getAuthHeaders?.() || {};
  const config = headers.Authorization ? { headers } : {};
  const response = await api.get("/api/shop", config);
  return response.data;
};

//Grab a specific product or commission
export const getCertainShoplist = async (productId) => {
  const response = await api.get(`/api/shop/${productId}`, authConfig());
  return response.data;
};

//Allow vendor to create a listing of their own
export const vendorCreateProduct = async (productData) => {
  const formData = new FormData();

  formData.append("title", productData.title);
  formData.append("description", productData.description);
  formData.append("material_type", productData.material_type);
  formData.append("base_price", productData.base_price);
  formData.append("category", productData.category);

  if (productData.imageFile) {
    formData.append("image", productData.imageFile);
  }

  const response = await api.post(
    "/api/shop",
    formData,
    authConfig()
  );

  return response.data;
};

//Allow vendor to update a listing of their own
export const updateCertainShoplist = async (productId, productData) => {
  const response = await api.put(`/api/shop/${productId}`, productData, authConfig());
  return response.data;
};

//Allow vendor to delete a listing of their own
export const deleteCertainShoplist = async (productId) => {
  const response = await api.delete(`/api/shop/${productId}`, authConfig());
  return response.data;
};

export const customerRequestProduct = async (listingId, requestData) => {
  const response = await api.post("/api/commission-requests", {listing_id: listingId, ...requestData,}, authConfig());
  return response.data;
};

export const getCommissionRequest = async (requestId) => {
  const response = await api.get(`/api/commission-requests/${requestId}`, authConfig());
  return response.data;
};

export const getCommissionRequests = async () => {
  const response = await api.get("/api/commission-requests", authConfig());
  return response.data;
};

export const submitCommissionQuote = async (requestId, quoteData) => {
  const response = await api.put(`/api/commission-requests/${requestId}/quote`, quoteData, authConfig());
  return response.data;
};

export const decideCommissionRequest = async (requestId, action, clientMessage = null) => {
  const response = await api.put(`/api/commission-requests/${requestId}/decision`, { action, client_message: clientMessage }, authConfig());
  return response.data;
};

export const declineCommissionRequest = async (requestId) => {
  const response = await api.put(`/api/commission-requests/${requestId}/vendor-decline`, {}, authConfig());
  return response.data;
}
