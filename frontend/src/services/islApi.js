
import axios from "axios";

const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

if (!apiUrl) {
  console.error("VITE_API_URL is not configured.");
}

const islApi = axios.create({
  baseURL: `${apiUrl}/api/predict/`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

islApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default islApi;
