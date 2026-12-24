import axios from "axios";

// In development the Vite server forwards /api to the backend (see vite.config.js),
// so the site also works from a phone, where "localhost" would be the phone itself
const DEFAULT_API_URL = import.meta.env.DEV ? "/api/v1" : "http://localhost:5000/api/v1";

const api = axios.create({
    baseURL: (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, ""),
});

// Attach the JWT token to every request automatically, if we have one saved
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
