import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || !role) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(role)) {
    // redirect unauthorized users to their own dashboard
    if (role === "admin") return <Navigate to="/admin/dashboard" replace />;
    if (role === "viewer") return <Navigate to="/viewer/dashboard" replace />;
    if (role === "healing_hod") return <Navigate to="/healing/dashboard" replace />;
    if (role === "rhapsody_hod") return <Navigate to="/rhapsody/dashboard" replace />;
    if (role === "ministry_hod") return <Navigate to="/ministry/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
