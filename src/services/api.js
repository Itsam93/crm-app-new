import axios from "axios";

const BASE_URL = "https://crm-be-1.onrender.com";

// ✅ Axios instance setup
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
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
    const res = await api.post("/api/auth/login", { password });

    if (!res.data?.token || !res.data?.role) {
      throw new Error("Login failed: invalid server response");
    }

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

/* ============================================================
   👥 PARTNERSHIP SERVICE (CRUD)
============================================================ */
export const PartnerService = {
  getAll: async () => {
    const res = await api.get(`/api/partners?_=${Date.now()}`); // prevent caching
    return Array.isArray(res.data) ? res.data : [];
  },

  getByArm: async (arm) => {
    const res = await api.get(`/api/partners/arm/${encodeURIComponent(arm)}?_=${Date.now()}`);
    return Array.isArray(res.data) ? res.data : [];
  },

  create: async (data) => (await api.post("/api/partners", data)).data,
  update: async (id, data) => (await api.put(`/api/partners/${id}`, data)).data,
  delete: async (id) => (await api.delete(`/api/partners/${id}`)).data,

  bulkUpload: async (fileData) =>
    (await api.post("/api/partners/bulk-upload", fileData, {
      headers: { "Content-Type": "multipart/form-data" },
    })).data,

  getTotalGivings: async () => (await api.get("/api/partners/totals")).data,

  getGroupSummary: async (groupName) =>
    (await api.get(`/api/partners/summary/group/${encodeURIComponent(groupName)}`)).data,
};

/* ============================================================
   📊 REPORTS SERVICE (HODs / Viewer)
============================================================ */
export const ReportService = {
  getArmReport: async (arm) => {
    const res = await api.get(`/api/partners/arm/${encodeURIComponent(arm)}?_=${Date.now()}`);
    return Array.isArray(res.data) ? res.data : [];
  },

  getTopGivers: async () => (await api.get("/api/partners/totals")).data,

  getGroupReport: async (groupName) =>
    (await api.get(`/api/partners/summary/group/${encodeURIComponent(groupName)}`)).data,
};

export default api;
