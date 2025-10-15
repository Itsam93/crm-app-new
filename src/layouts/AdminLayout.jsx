import { Outlet, Link } from "react-router-dom";
import { AuthService } from "../services/api";

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        <button
          onClick={() => AuthService.logout() && window.location.reload()}
          className="px-3 py-1 bg-red-500 rounded hover:bg-red-600 transition"
        >
          Logout
        </button>
      </header>
      <nav className="bg-gray-100 p-4 flex gap-4">
        <Link to="/admin/givings" className="hover:underline">Givings</Link>
        <Link to="/admin/manage-partners" className="hover:underline">Manage Partners</Link>
      </nav>
      <main className="flex-1 p-6 bg-gray-50">
        <Outlet />
      </main>
    </div>
  );
}
