import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { AuthService } from "../services/authService";

export default function Login() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const roleRoutes = {
    admin: "/admin/dashboard",
    hod: "/hod/givings",
    healing_hod: "/hod/givings",
    rhapsody_hod: "/hod/givings",
    ministry_hod: "/hod/givings",
    viewer: "/viewer/dashboard",
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const selectedRole = params.get("role")?.toLowerCase() || "";
    setRole(selectedRole);

    const currentRole = AuthService.getRole();
    if (currentRole && currentRole !== selectedRole) {
      AuthService.logout();
    }
  }, [location.search]);

  // ✅ Redirect if already authenticated
  useEffect(() => {
    const currentRole = AuthService.getRole();
    if (AuthService.isAuthenticated() && currentRole && roleRoutes[currentRole]) {
      navigate(roleRoutes[currentRole], { replace: true });
    }
  }, []); // run once

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // ✅ Pass role to AuthService
      const { role: loggedRole } = await AuthService.login(role, password);
      const target = roleRoutes[loggedRole] || "/login";

      // small delay for smoother UX
      setTimeout(() => navigate(target, { replace: true }), 800);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid password");
      setLoading(false);
    }
  };

  // ✅ Dynamic heading & button color based on role
  const getTitle = () => {
    switch (role) {
      case "admin":
        return "Admin Login";
      case "viewer":
        return "Viewer Login";
      case "hod":
      case "healing_hod":
      case "rhapsody_hod":
      case "ministry_hod":
        return "Head of Department Login";
      default:
        return "Login";
    }
  };

  const getColor = () => {
    switch (role) {
      case "admin":
        return "bg-blue-600 hover:bg-blue-700";
      case "viewer":
        return "bg-green-600 hover:bg-green-700";
      case "hod":
      case "healing_hod":
      case "rhapsody_hod":
      case "ministry_hod":
        return "bg-purple-600 hover:bg-purple-700";
      default:
        return "bg-gray-600 hover:bg-gray-700";
    }
  };

  return (
    <div className="relative flex h-screen items-center justify-center bg-gray-100 overflow-hidden">
      {/* ✅ Back to Home */}
      <Link
        to="/"
        className="absolute top-6 left-6 text-blue-600 font-semibold hover:underline flex items-center gap-1"
      >
        ← Back to Home
      </Link>

      {/* ✅ Blur + Spinner Overlay when loading */}
      {loading && (
        <div className="absolute inset-0 bg-white/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="flex flex-col items-center">
            <svg
              className="animate-spin h-10 w-10 text-blue-600 mb-3"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              ></path>
            </svg>
            <p className="text-blue-700 font-semibold animate-pulse">
              Logging in, please wait...
            </p>
          </div>
        </div>
      )}

      {/* ✅ Login Card */}
      <div
        className={`bg-white p-8 rounded-2xl shadow-md w-96 transition-all duration-300 ${
          loading ? "blur-sm" : ""
        }`}
      >
        {/* Dynamic Title */}
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          {getTitle()}
        </h2>

        <form onSubmit={handleLogin}>
          <div className="mb-4 relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-2 text-gray-500"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className={`${getColor()} text-white w-full py-2 rounded font-semibold transition-transform transform hover:scale-105`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
