import axios from "axios";

// ✅ Base URL for your backend API
const BASE_URL = "https://crm-be-1.onrender.com"; // remove trailing slash

// ✅ Axios instance setup
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000, // 15 seconds
});

// ✅ Automatically attach token (if any) to every request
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

// ✅ Global response/error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error("API Error:", error.response.data?.message || error.message);
    } else {
      console.error("Network Error:", error.message);
    }
    return Promise.reject(error);
  }
);

/* ============================================================
   🔐 AUTHENTICATION SERVICE
============================================================ */
export const AuthService = {
  login: async (password) => {
    try {
      const res = await api.post("/api/auth/login", { password });

      // Ensure token and role are returned
      if (!res.data?.token || !res.data?.role) {
        throw new Error("Login failed: invalid server response");
      }

      const { token, role } = res.data;

      // Store token and role in localStorage
      localStorage.setItem("crm_token", token);
      localStorage.setItem("crm_role", role);

      return res.data;
    } catch (err) {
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

/* ============================================================
   👥 PARTNERSHIP SERVICE (CRUD)
============================================================ */
export const PartnerService = {
  getAll: () => api.get("/api/partners"),
  getByArm: (arm) => api.get(`/api/partners/arm/${encodeURIComponent(arm)}`),
  create: (data) => api.post("/api/partners", data),
  update: (id, data) => api.put(`/api/partners/${id}`, data),
  delete: (id) => api.delete(`/api/partners/${id}`),
  bulkUpload: (fileData) => api.post("/api/partners/bulk-upload", fileData),
  getTotalGivings: () => api.get("/api/partners/totals"),
  getGroupSummary: (groupName) =>
    api.get(`/api/partners/summary/group/${encodeURIComponent(groupName)}`),
};

/* ============================================================
   📊 REPORTS SERVICE (HODs / Viewer)
============================================================ */
export const ReportService = {
  getArmReport: (arm) => api.get(`/api/partners/arm/${encodeURIComponent(arm)}`),
  getTopGivers: () => api.get("/api/partners/totals"),
  getGroupReport: (groupName) =>
    api.get(`/api/partners/summary/group/${encodeURIComponent(groupName)}`),
};

export default api;
