import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthService } from "./services/api"; // adjust path if services is at src/services

// Pages
import AdminGivings from "./pages/admin/Givings";
import ManagePartners from "./pages/admin/ManagePartners";
import HODGivings from "./pages/hod/Givings";
import ViewerGivings from "./pages/viewer/Givings";
import Login from "./pages/Login";

// Layouts
import AdminLayout from "./layouts/AdminLayout";
import HODLayout from "./layouts/HODLayout";
import ViewerLayout from "./layouts/ViewerLayout";

// Protected Route Component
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

// Main App
export default function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="givings" element={<AdminGivings />} />
          <Route path="manage-partners" element={<ManagePartners />} />
        </Route>

        {/* HOD Routes */}
        <Route
          path="/hod"
          element={
            <ProtectedRoute roles={["HealingHOD", "RhapsodyHOD", "MinistryHOD"]}>
              <HODLayout />
            </ProtectedRoute>
          }
        >
          <Route path="givings" element={<HODGivings />} />
        </Route>

        {/* Viewer Routes */}
        <Route
          path="/viewer"
          element={
            <ProtectedRoute roles={["Viewer"]}>
              <ViewerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="givings" element={<ViewerGivings />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
    </Router>
  );
}
