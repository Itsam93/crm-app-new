// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthService } from "./services/api";

// Pages
import AdminGivings from "./pages/Admin/Givings";
import ManagePartners from "./pages/Admin/ManagePartners";
import HODGivings from "./pages/hod/Givings";
import ViewerGivings from "./pages/Viewer/Givings";
import Login from "./pages/Login";

// Layouts
import AdminLayout from "./layouts/AdminLayout";
import HODLayout from "./layouts/HODLayout";
import ViewerLayout from "./layouts/ViewerLayout";

// Role constants (must match backend)
const ROLES = {
  ADMIN: "admin",
  VIEWER: "viewer",
  HEALING_HOD: "healing_hod",
  RHAPSODY_HOD: "rhapsody_hod",
  MINISTRY_HOD: "ministry_hod",
};

// Protected Route
function ProtectedRoute({ children, roles }) {
  const userRole = AuthService.getRole();
  if (!AuthService.isAuthenticated()) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(userRole)) return <Navigate to="/unauthorized" replace />;
  return children;
}

// Unauthorized Page
function Unauthorized() {
  return (
    <div className="h-screen flex items-center justify-center">
      <h1 className="text-3xl font-semibold text-red-600">Unauthorized Access</h1>
    </div>
  );
}

// Default layout wrapper (with Outlet)
const LayoutWrapper = ({ children }) => <div>{children}<Outlet /></div>;

export default function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Default redirect to /admin/givings */}
          <Route index element={<Navigate to="givings" replace />} />
          <Route path="givings" element={<AdminGivings />} />
          <Route path="manage-partners" element={<ManagePartners />} />
        </Route>

        {/* HOD Routes */}
        <Route
          path="/hod"
          element={
            <ProtectedRoute
              roles={[ROLES.HEALING_HOD, ROLES.RHAPSODY_HOD, ROLES.MINISTRY_HOD]}
            >
              <HODLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="givings" replace />} />
          <Route path="givings" element={<HODGivings />} />
        </Route>

        {/* Viewer Routes */}
        <Route
          path="/viewer"
          element={
            <ProtectedRoute roles={[ROLES.VIEWER]}>
              <ViewerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="givings" replace />} />
          <Route path="givings" element={<ViewerGivings />} />
        </Route>

        {/* Unauthorized Page */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
