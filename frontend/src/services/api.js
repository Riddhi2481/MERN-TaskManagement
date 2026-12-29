import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiUrl = configuredApiUrl
  ? `${configuredApiUrl
      .replace(/\/+$/, "")
      .replace(/(?:\/api)+$/, "")}/api`
  : "";

if (
  import.meta.env.PROD &&
  (!apiUrl ||
    /localhost|127\.0\.0\.1|your-backend-url/i.test(apiUrl))
) {
  throw new Error(
    "VITE_API_URL must be configured for production and must not use localhost."
  );
}

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;