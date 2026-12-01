<<<<<<< HEAD
import axios from "axios";

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
	headers: {
		"Content-Type": "application/json",
	},
});

// Automatically attach the JWT token to requests.
api.interceptors.request.use((config) => {
	const token = localStorage.getItem("token");

	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}

	return config;
});

export default api;
=======
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000', // Based off backend work
});
export default api;
>>>>>>> 817c57077891c8cf4ac656ff7e0c1200b6937ed6
