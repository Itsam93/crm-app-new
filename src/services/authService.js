// src/services/authService.js
import api from "./api";

export const AuthService = {
  /* ==============================================================
     LOGIN: authenticate user and save token + role
  ============================================================== */
  async login(role, password) {
    const res = await api.post("/auth/login", { role, password });
    const { token, role: loggedRole } = res.data;

    // Save securely in localStorage
    localStorage.setItem("token", token);
    localStorage.setItem("role", loggedRole.toLowerCase());

    console.log("✅ Logged in as:", loggedRole);
    return { token, role: loggedRole.toLowerCase() };
  },

  /* ==============================================================
     LOGOUT: clear credentials and redirect to login
  ============================================================== */
  logout(reason = "Session expired") {
    console.warn("🚪 Logging out:", reason);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  },

  /* ==============================================================
     GET USER ROLE
  ============================================================== */
  getRole() {
    const role = localStorage.getItem("role");
    return role ? role.toLowerCase() : null;
  },

  /* ==============================================================
     AUTH CHECK (handles JWT + mock tokens)
     → Automatically logs out if expired
  ============================================================== */
  isAuthenticated() {
    const token = localStorage.getItem("token");
    if (!token) return false;

    // Non-JWT tokens (mock/dev mode)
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

  /* ==============================================================
     AUTO-LOGOUT TIMER (optional: call on app start)
  ============================================================== */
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
