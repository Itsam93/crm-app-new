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

// Layout
import AdminLayout from "./layouts/AdminLayout.jsx";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import Church from "./pages/admin/Church.jsx";
import Givings from "./pages/admin/Givings.jsx";
import Member from "./pages/admin/Member.jsx";
import PartnershipManagement from "./pages/admin/PartnershipManagement.jsx";
import Group from "./pages/admin/Group.jsx";
import GroupTable from "./pages/admin/GroupTable.jsx"; 

// HOD / Viewer Pages
import HODGivings from "./pages/hod/HODGivings.jsx";

// Public Pages
import Login from "./pages/Login.jsx";
import HomePage from "./pages/home/HomePage.jsx";

/* ==============================================================
   DEFAULT REDIRECT PATHS BY ROLE
   ============================================================== */
const roleRoutes = {
  admin: "/admin/dashboard",
  healing_hod: "/hod/givings",
  rhapsody_hod: "/hod/givings",
  ministry_hod: "/hod/givings",
  viewer: "/hod/givings",
};

/* ==============================================================
   PROTECTED ROUTE COMPONENT
   ============================================================== */
function ProtectedRoute({ children, roles }) {
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const role = AuthService.getRole();
    if (AuthService.isAuthenticated() && role) {
      setUserRole(role.toLowerCase());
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
    const redirectTo = roleRoutes[userRole] || "/login";
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}

/* ==============================================================
   MAIN APP COMPONENT
   ============================================================== */
export default function App() {
  return (
    <Router>
      <Routes>
        {/* ===== PUBLIC ROUTES ===== */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />

        {/* ===== ADMIN ROUTES ===== */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Default route */}
          <Route index element={<Navigate to="dashboard" replace />} />

          {/* Main admin pages */}
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="churches" element={<Church />} />
          <Route path="groups" element={<Group />} /> {/* ✅ Main Group page */}
          <Route path="groups/table" element={<GroupTable />} /> {/* ✅ Table page */}
          <Route path="givings" element={<Givings />} />
          <Route path="members" element={<Member />} />
          <Route path="partnership" element={<PartnershipManagement />} />

          {/* Placeholder pages for dashboard buttons */}
          <Route path="givings/new" element={<div>New Giving Page</div>} />
          <Route path="givings/bulk" element={<div>Bulk Upload Page</div>} />
          <Route path="reports" element={<div>Reports Page</div>} />
        </Route>

        {/* ===== HOD / VIEWER ROUTES ===== */}
        <Route
          path="/hod/givings"
          element={
            <ProtectedRoute
              roles={[
                "healing_hod",
                "rhapsody_hod",
                "ministry_hod",
                "viewer",
              ]}
            >
              <HODGivings />
            </ProtectedRoute>
          }
        />

        {/* ===== UNIVERSAL REDIRECT ===== */}
        <Route
          path="/redirect"
          element={
            AuthService.isAuthenticated() ? (
              <Navigate
                to={roleRoutes[AuthService.getRole()?.toLowerCase()] || "/login"}
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* ===== FALLBACK ===== */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
