import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000', // Based off backend work
});

export default api;