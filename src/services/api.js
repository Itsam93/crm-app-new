// src/services/api.js
import axios from "axios";

// Base URL for your backend API
const BASE_URL = "https://crm-be-1.onrender.com/api";

// Axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("crm_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error("API Error:", error.response.data.message || error.message);
    } else {
      console.error("Network Error:", error.message);
    }
    return Promise.reject(error);
  }
);

/* ============================================================
   AUTHENTICATION SERVICE
============================================================ */
export const AuthService = {
  login: async (password) => {
    try {
      const res = await api.post("/auth/login", { password });

      // Make sure server returned token & role
      if (!res.data || !res.data.token || !res.data.role) {
        throw new Error("Login failed: Invalid server response");
      }

      const { token, role } = res.data;

      // Store in localStorage
      localStorage.setItem("crm_token", token);
      localStorage.setItem("crm_role", role);

      return res.data;
    } catch (err) {
      // Provide a proper error message
      throw err.response?.data || { message: err.message || "Login failed" };
    }
  },

  logout: () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_role");
  },

  getRole: () => localStorage.getItem("crm_role"),

  isAuthenticated: () => !!localStorage.getItem("crm_token"),
};

export default api;
