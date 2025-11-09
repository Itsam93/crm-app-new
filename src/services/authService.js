// src/services/authService.js
import api from "./api";

const HOD_ROLES = ["healing_hod", "rhapsody_hod", "ministry_hod"];

export const AuthService = {
  /**
   * LOGIN
   */
  async login(role, password) {
    console.log("🔑 Attempting login with role:", role);

    try {
      const res = await api.post("/auth/login", { role, password });
      console.log("📥 Login response from API:", res.data);

      const { token, role: loggedRole, userId } = res.data;
      if (!token) throw new Error("Token not returned from API");

      // Store token and normalized role
      localStorage.setItem("token", token);
      localStorage.setItem("role", loggedRole.toLowerCase());

      // Store the correct ID based on role type
      if (HOD_ROLES.includes(loggedRole.toLowerCase())) {
        localStorage.setItem("hodId", userId);
        localStorage.removeItem("userId");
        console.log("💼 HOD detected → stored hodId:", userId);
      } else {
        localStorage.setItem("userId", userId);
        localStorage.removeItem("hodId");
        console.log("👤 Regular user → stored userId:", userId);
      }

      // Start auto-logout timer
      this.startAutoLogoutTimer();
      return { token, role: loggedRole.toLowerCase(), userId };
    } catch (err) {
      console.error("❌ Login failed:", err.response?.data || err.message);
      throw err;
    }
  },

  /**
   * LOGOUT
   */
  logout(reason = "Session expired") {
    console.warn("🚪 Logging out user:", reason);
    ["token", "role", "hodId", "userId"].forEach((k) => localStorage.removeItem(k));
    window.location.replace("/login");
  },

  /**
   * ROLE HELPERS
   */
  getRole() {
    return localStorage.getItem("role")?.toLowerCase() || null;
  },

  getUserId() {
    return localStorage.getItem("hodId") || localStorage.getItem("userId") || null;
  },

  /**
   * AUTH HEADER
   */
  getAuthHeader() {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  },

  /**
   * AUTH CHECK
   */
  isAuthenticated() {
    const token = localStorage.getItem("token");
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const exp = payload.exp ? payload.exp * 1000 : null;

      if (exp && exp < Date.now()) {
        console.warn("⏰ Token expired, forcing logout...");
        this.logout("Token expired");
        return false;
      }

      console.log("✅ Token valid for role:", payload.role);
      return true;
    } catch (err) {
      console.warn("Invalid token format", err);
      this.logout("Invalid token");
      return false;
    }
  },

  /**
   * AUTO LOGOUT TIMER
   */
  startAutoLogoutTimer() {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const exp = payload.exp ? payload.exp * 1000 : null;

      if (!exp) return;
      const remaining = exp - Date.now();

      if (remaining > 0) {
        console.log(`🕒 Auto logout scheduled in ${(remaining / 1000 / 60).toFixed(1)} minutes`);
        setTimeout(() => this.logout("Session expired (auto)"), remaining);
      } else {
        this.logout("Token expired");
      }
    } catch (err) {
      console.error("Auto logout error:", err);
    }
  },
};

export default AuthService;
