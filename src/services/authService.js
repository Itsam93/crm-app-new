// src/services/authService.js 
import api from "./api";

export const AuthService = {
  async login(role, password) {
    const res = await api.post("/auth/login", { role, password });
    const { token, role: loggedRole, userId } = res.data; // assume backend returns userId

    localStorage.setItem("token", token);
    localStorage.setItem("role", loggedRole.toLowerCase());
    localStorage.setItem("userId", userId); // store HOD ID

    console.log("✅ Logged in as:", loggedRole, "ID:", userId);
    return { token, role: loggedRole.toLowerCase(), userId };
  },

  logout(reason = "Session expired") {
    console.warn("🚪 Logging out:", reason);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId"); // clear stored ID
    window.location.href = "/login";
  },

  getRole() {
    const role = localStorage.getItem("role");
    return role ? role.toLowerCase() : null;
  },

  setRole(role) {
    if (role) localStorage.setItem("role", role.toLowerCase());
  },

  // ✅ New getter for HOD ID
  getUserId() {
    return localStorage.getItem("userId") || null;
  },

  isAuthenticated() {
    const token = localStorage.getItem("token");
    if (!token) return false;
    if (!token.includes(".")) return true;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const exp = payload.exp ? payload.exp * 1000 : null;
      if (exp && exp < Date.now()) {
        this.logout("Token expired");
        return false;
      }
      return true;
    } catch (err) {
      console.error("Invalid token format:", err);
      this.logout("Invalid token");
      return false;
    }
  },

  startAutoLogoutTimer() {
    const token = localStorage.getItem("token");
    if (!token || !token.includes(".")) return;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const exp = payload.exp ? payload.exp * 1000 : null;
      if (!exp) return;
      const remainingTime = exp - Date.now();
      if (remainingTime > 0) {
        setTimeout(() => {
          this.logout("Session expired (auto)");
        }, remainingTime);
      } else {
        this.logout("Session already expired");
      }
    } catch (err) {
      console.error("Auto-logout error:", err);
    }
  },
};
