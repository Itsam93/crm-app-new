// ProtectedAdminRoute.jsx
import { Navigate } from "react-router-dom";
import { AuthService } from "../services/api";

const ProtectedAdminRoute = ({ children }) => {
  const isAuth = AuthService.isAuthenticated();
  const role = AuthService.getRole();

  if (!isAuth || role?.toLowerCase() !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedAdminRoute;
