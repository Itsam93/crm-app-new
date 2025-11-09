import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthService } from "../services/authService";
import { Button } from "@/components/ui/Button";

export default function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roleRoutes = {
    admin: "/admin/dashboard",
    viewer: "/viewer/dashboard",
    healing_hod: "/hod/dashboard",
    rhapsody_hod: "/hod/dashboard",
    ministry_hod: "/hod/dashboard",
  };

  const availableRoles = [
    { key: "admin", label: "Admin" },
    { key: "viewer", label: "Viewer" },
    { key: "healing_hod", label: "Healing HOD" },
    { key: "rhapsody_hod", label: "Rhapsody HOD" },
    { key: "ministry_hod", label: "Ministry HOD" },
  ];

  useEffect(() => {
    if (AuthService.isAuthenticated()) {
      const currentRole = AuthService.getRole();
      navigate(roleRoutes[currentRole] || "/", { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!role) return setError("Please select a role");
    if (!password) return setError("Please enter password");

    setLoading(true);
    try {
      const res = await AuthService.login(role, password);
      navigate(roleRoutes[res.role.toLowerCase()] || "/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-blue-100 via-white to-blue-100 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 transition-transform transform hover:-translate-y-1 hover:shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="text-blue-600 font-medium hover:text-blue-800 transition-colors"
          >
            ← Back
          </Link>
          <h2 className="text-xl font-bold text-gray-800">Sign in</h2>
          <div style={{ width: 40 }} />
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Role</label>
            <select
              value={role}
              onChange={(e) => { setRole(e.target.value); setError(""); }}
              className="w-full border border-gray-300 rounded-lg p-2 mb-1 focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition"
              required
            >
              <option value="">Select role</option>
              {availableRoles.map((r) => (
                <option key={r.key} value={r.key}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 pr-10 focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition"
                placeholder="Enter password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                aria-label="Toggle password visibility"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button
            type="submit"
            className="w-full py-2 mt-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow transition-all disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
