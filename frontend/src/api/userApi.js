    //Responsible for connecting frontend to backend for the user profile
    import api from "./api";
    import { getAuthHeaders } from "./authHeaders";

    const authConfig = () => ({
    headers: getAuthHeaders(),
    });

    //Create a new user account 
    export const createNewUser = async (userData) => {
    const response = await api.post("/api/users", userData);
    return response.data;
    };

    //Obtain current user's account data
    export const getCurrentUserInfo = async () => {
    const response = await api.get("/api/users/me", authConfig());
    return response.data;   
    };

    //Update current user's account data
    export const updateCurrentUserInfo = async (userId, userData) => {
    const response = await api.put(`/api/users/${userId}`, userData, authConfig());
    return response.data;
    };

    //Delete the current user's account 
    export const deleteCurrentUser = async (userId) => {
    const response = await api.delete(`/api/users/${userId}`, authConfig());
    return response.data;
    };

    export const loginUser = async (loginData) => {
        const response = await api.post("/api/auth/login", loginData);
        return response.data;
    };

    export const refreshAccessToken = async (refreshToken) => {
        const response = await api.post("/api/auth/refresh", { 
            refresh_token: refreshToken });

        return response.data;
    };

    export const uploadProfilePicture = async (imageFile) => {
        const formData = new FormData();
        formData.append("image", imageFile);

        const response = await api.put(
            "/api/users/me/profile-picture",
            formData,
            authConfig()
        );
        return response.data;
    }