import axios from "axios";

const BASE_URL = "https://crm-be-1.onrender.com";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("crm_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) console.error("API Error:", error.response.data?.message || error.message);
    else console.error("Network Error:", error.message);
    return Promise.reject(error);
  }
);

export const AuthService = {
  login: async (password) => {
    const res = await api.post("/api/auth/login", { password });
    if (!res.data?.token || !res.data?.role) throw new Error("Login failed");

    const { token, role } = res.data;
    localStorage.setItem("crm_token", token);
    localStorage.setItem("crm_role", role);
    return { token, role };
  },
  logout: () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_role");
  },
  getRole: () => localStorage.getItem("crm_role"),
  isAuthenticated: () => !!localStorage.getItem("crm_token"),
};

export default api;
