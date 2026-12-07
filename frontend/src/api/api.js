import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000', // Based off backend work
});

api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = window.localStorage.getItem('token');

        if (token && config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            originalRequest?._retry ||
            originalRequest?.url?.includes('/api/auth/refresh')
        ) {
            return Promise.reject(error);
        }

        const storedRefreshToken =
            typeof window !== 'undefined'
                ? window.localStorage.getItem('refresh_token')
                : null;
        
        if (!storedRefreshToken) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const refreshResponse = await axios.post(
                `${'http://127.0.0.1:8000'}/api/auth/refresh`,
            {
                refresh_token: storedRefreshToken,
            }
        );

        const tokenData = refreshResponse.data;

        window.localStorage.setItem('token', tokenData.access_token);

        if (tokenData.refresh_token) {
            window.localStorage.setItem(
                'refresh_token',
                tokenData.refresh_token
            );
        }

        originalRequest.headers.Authorization = `Bearer ${tokenData.access_token}`;

        return api(originalRequest);
        } catch (refreshError) {
            window.localStorage.removeItem('token');
            window.localStorage.removeItem('refresh_token');

            return Promise.reject(refreshError);
        }
    }
);

export default api;