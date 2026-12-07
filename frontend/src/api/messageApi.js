import api from "./api";

export const getMessages = async () => {
  const response = await api.get("/api/messages");
  return response.data;
};

export const sendMessage = async (messageData) => {
  const response = await api.post(
    "/api/messages",
    messageData
  );

  return response.data;
};

export const markMessageAsRead = async (messageId) => {
  const response = await api.patch(
    `/api/messages/${messageId}/read`
  );

  return response.data;
};