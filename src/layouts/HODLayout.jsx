import { Outlet } from "react-router-dom";
import { AuthService } from "../services/authService";

export default function HODLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-blue-700 text-white py-4 px-6 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-semibold">Head of Department Dashboard</h1>
        <button
          onClick={() => AuthService.logout()}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-medium"
        >
          Logout
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
