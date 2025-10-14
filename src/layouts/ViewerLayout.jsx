import { Outlet } from "react-router-dom";

export default function ViewerLayout() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-green-600 text-white p-4">Viewer Dashboard</header>
      <main className="p-4">
        <Outlet />
      </main>
    </div>
  );
}
