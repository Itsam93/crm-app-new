import axios from "axios";

// ✅ Base URL for your backend API
const BASE_URL = "https://crm-be-1.onrender.com/api";

// ✅ Axios instance setup
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000, // timeout after 15 seconds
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
      console.error("API Error:", error.response.data.message || error.message);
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
    const res = await api.post("/auth/login", { password });
    const { token, role } = res.data;

    // Store token and role in localStorage
    localStorage.setItem("crm_token", token);
    localStorage.setItem("crm_role", role);

    return res.data;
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
  getAll: () => api.get("/partners"),
  getByArm: (arm) => api.get(`/partners/arm/${encodeURIComponent(arm)}`),
  create: (data) => api.post("/partners", data),
  update: (id, data) => api.put(`/partners/${id}`, data),
  delete: (id) => api.delete(`/partners/${id}`),
  bulkUpload: (fileData) => api.post("/partners/bulk-upload", fileData),
  getTotalGivings: () => api.get("/partners/totals"),
  getGroupSummary: (groupName) =>
    api.get(`/partners/summary/group/${encodeURIComponent(groupName)}`),
};

/* ============================================================
   📊 REPORTS SERVICE (HODs / Viewer)
   ============================================================ */
export const ReportService = {
  getArmReport: (arm) => api.get(`/partners/arm/${encodeURIComponent(arm)}`),
  getTopGivers: () => api.get("/partners/totals"),
  getGroupReport: (groupName) =>
    api.get(`/partners/summary/group/${encodeURIComponent(groupName)}`),
};

export default api;
