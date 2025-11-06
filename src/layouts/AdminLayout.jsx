// src/layouts/AdminLayout.jsx
import { Outlet } from "react-router-dom";
import { AuthService } from "../services/AuthService";

export default function AdminLayout() {
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      

      {/* Main Content */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t text-center py-3 text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} Admin Dashboard
      </footer>
    </div>
  );
}
