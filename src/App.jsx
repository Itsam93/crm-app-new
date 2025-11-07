// src/App.jsx
import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthService } from "./services/authService";

// Layouts
import AdminLayout from "./layouts/AdminLayout.jsx";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import Church from "./pages/admin/Church.jsx";
import Givings from "./pages/admin/Givings.jsx";
import Member from "./pages/admin/Member.jsx";
import PartnershipManagement from "./pages/admin/PartnershipManagement.jsx";
import Group from "./pages/admin/Group.jsx";
import GroupTable from "./pages/admin/GroupTable.jsx";

// Public Pages
import Login from "./pages/Login.jsx";
import HomePage from "./pages/home/HomePage.jsx";

// HOD Dashboard
import HodDashboard from "./pages/hod/Dashboard.jsx";

/* ================================
   Role-based dashboard paths
================================ */
const roleRoutes = {
  admin: "/admin/dashboard",
  healing_hod: "/hod/dashboard",
  rhapsody_hod: "/hod/dashboard",
  ministry_hod: "/hod/dashboard",
  viewer: "/hod/dashboard",
};

/* ================================
   Protected Route Component
================================ */
function ProtectedRoute({ children, roles }) {
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const role = AuthService.getRole()?.toLowerCase();
    if (AuthService.isAuthenticated() && role) {
      setUserRole(role);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/60 backdrop-blur-sm z-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-2 text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!AuthService.isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(userRole)) {
    const redirectTo = roleRoutes[userRole] || "/";
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}

/* ================================
   Automatic Redirect After Login
================================ */
function LoginRedirect() {
  const role = AuthService.getRole()?.toLowerCase();
  const target = roleRoutes[role] || "/login";
  return <Navigate to={target} replace />;
}

/* ================================
   Main App Component
================================ */
export default function App() {
  return (
    <Router>
      <Routes>
        {/* ===== PUBLIC ROUTES ===== */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />

        {/* ===== REDIRECT LOGGED IN USERS ===== */}
        <Route path="/redirect" element={<LoginRedirect />} />

        {/* ===== ADMIN ROUTES ===== */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="churches" element={<Church />} />
          <Route path="groups" element={<Group />} />
          <Route path="groups/table" element={<GroupTable />} />
          <Route path="givings" element={<Givings />} />
          <Route path="members" element={<Member />} />
          <Route path="partnership" element={<PartnershipManagement />} />
        </Route>

        {/* ===== HOD / VIEWER DASHBOARD ===== */}
        <Route
          path="/hod/dashboard"
          element={
            <ProtectedRoute roles={["healing_hod","rhapsody_hod","ministry_hod","viewer"]}>
              <HodDashboard />
            </ProtectedRoute>
          }
        />

        {/* ===== CATCH-ALL / FALLBACK ===== */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
