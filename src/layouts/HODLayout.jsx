import { Outlet } from "react-router-dom";

export default function HODLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-600 text-white p-4">HOD Dashboard</header>
      <main className="p-4">
        <Outlet />
      </main>
    </div>
  );
}
