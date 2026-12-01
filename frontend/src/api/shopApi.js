//Responsible for connecting frontend to backend for the shop
import api from "./api";

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

//Grab the list of products and commissions 
export const getAllShopList = async () => {
  const response = await api.get("/api/shop");
  return response.data;
};

//Grab a specific product or commission
export const getCertainShoplist = async (productId) => {
  const response = await api.get(`/api/shop/${productId}`, authConfig());
  return response.data;
};

//Allow vendor to create a listing of their own
export const vendorCreateProduct = async (productData) => {
  const response = await api.post("/api/shop", productData, authConfig());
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

//Allow a customer to request a custom job (uses query parameter)
export const customerRequestProduct = async (vendorId, requestData) => {
   const response = await api.post("/api/commission-requests", requestData, { ...authConfig(), params: { vendor_id: vendorId } });  
   return response.data;
};