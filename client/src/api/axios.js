import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
        || "http://localhost:5000/api",

    headers: {
        "Content-Type": "application/json"
    },

    timeout: 10000
});

// Automatically attach JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("sweety_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },

    (error) => Promise.reject(error)
);

// Handle expired or invalid authentication
api.interceptors.response.use(
    (response) => response,

    (error) => {
        const url = error.config?.url || "";

        const isAuthRequest =
            url === "/auth/login" ||
            url === "/auth/register";

        if (
            error.response?.status === 401 &&
            !isAuthRequest
        ) {
            localStorage.removeItem("sweety_token");

            window.dispatchEvent(
                new Event("sweety:unauthorized")
            );
        }

        return Promise.reject(error);
    }
);

export default api;