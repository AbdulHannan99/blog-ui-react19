// File: src/api/axiosClient.js
import axios from "axios";

// 👉 CHANGE THIS to match your API URL + port
// Example: https://localhost:7123/api
const API_BASE_URL = "https://localhost:7188/api";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
});

// Attach JWT token on each request (if present)
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosClient;
