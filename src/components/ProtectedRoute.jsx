import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { AuthService } from "../services/authService";

export default function ProtectedRoute({ children, allowedRoles }) {
  const [userRole, setUserRole] = useState(undefined);

  useEffect(() => {
    const role = AuthService.getRole();
    setUserRole(role || null);
  }, []);

  // 🌀 Show spinner while verifying role
  if (userRole === undefined) {
    return (
      <div className="flex items-center justify-center h-screen bg-white/50">
        <svg
          className="animate-spin h-10 w-10 text-blue-600"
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
      </div>
    );
  }

  // 🚫 Not authenticated or no role
  if (!AuthService.isAuthenticated() || !userRole) {
    return <Navigate to="/login" replace />;
  }

  // 🚦 If role doesn’t match allowed roles → redirect to their correct dashboard
  if (!allowedRoles.includes(userRole.toLowerCase())) {
    const redirects = {
      admin: "/admin/dashboard",
      healing_hod: "/hod/givings",
      rhapsody_hod: "/hod/givings",
      ministry_hod: "/hod/givings",
      viewer: "/viewer/dashboard", // ✅ fixed: viewer → viewer dashboard
    };

    return <Navigate to={redirects[userRole] || "/login"} replace />;
  }

  // ✅ Authorized
  return children;
}
