import { Navigate } from "react-router-dom";
import { AuthService } from "../services/api";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("crm_token");
  const role = AuthService.getRole(); // uses AuthService to get role

  // If not authenticated, redirect to login
  if (!token || !role) {
    return <Navigate to="/login" replace />;
  }

  // If role is not allowed, redirect to their own dashboard
  if (allowedRoles && !allowedRoles.includes(role.toLowerCase())) {
    switch (role.toLowerCase()) {
      case "admin":
        return <Navigate to="/admin/dashboard" replace />;
      case "viewer":
        return <Navigate to="/viewer/dashboard" replace />;
      case "healing_hod":
        return <Navigate to="/healing-hod/dashboard" replace />;
      case "rhapsody_hod":
        return <Navigate to="/rhapsody-hod/dashboard" replace />;
      case "ministry_hod":
        return <Navigate to="/ministry-hod/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  // If authorized, render children
  return children;
};

export default ProtectedRoute;
