// src/pages/hod/HodDashboard.jsx
import { useState, useEffect } from "react";
import { AuthService } from "../../services/authService";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function HodDashboard() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("dashboard"); // dashboard | individual | church | group
  const [totalGiving, setTotalGiving] = useState(0);
  const [topIndividuals, setTopIndividuals] = useState([]);
  const [topChurches, setTopChurches] = useState([]);
  const [topGroups, setTopGroups] = useState([]);
  const [reportsData, setReportsData] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();
  const role = AuthService.getRole();
  const hodId = AuthService.getUserId(); // Current HOD ID

  const hodDisplayName = () => {
    if (!role) return "";
    if (role.includes("rhapsody")) return "Rhapsody HOD";
    if (role.includes("healing")) return "Healing School HOD";
    if (role.includes("ministry")) return "Ministry Programs HOD";
    return "HOD";
  };

  useEffect(() => {
    if (!AuthService.isAuthenticated() || !role?.includes("hod")) {
      AuthService.logout("Unauthorized access");
      return;
    }
    fetchDashboardData();
  }, []);

  // Fetch main dashboard data filtered by HOD
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [totalRes, individualsRes, churchesRes, groupsRes] = await Promise.all([
        api.get(`/givings?hodId=${hodId}`),
        api.get(`/givings/reports?type=member&hodId=${hodId}`),
        api.get(`/givings/reports?type=church&hodId=${hodId}`),
        api.get(`/givings/reports?type=group&hodId=${hodId}`),
      ]);

      // Compute total giving from the first endpoint
      const total = totalRes.data.data?.reduce((acc, g) => acc + g.amount, 0) || 0;
      setTotalGiving(total);

      setTopIndividuals(individualsRes.data || []);
      setTopChurches(churchesRes.data || []);
      setTopGroups(groupsRes.data || []);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      alert("Failed to fetch dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async (type) => {
    setReportsLoading(true);
    try {
      const res = await api.get(`/givings/reports?type=${type}&hodId=${hodId}`);
      setReportsData(res.data || []);
    } catch (err) {
      console.error(`Error fetching ${type} reports:`, err);
      alert("Failed to fetch reports.");
    } finally {
      setReportsLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      setLoggingOut(true);
      setTimeout(() => {
        AuthService.logout("User logged out");
      }, 500);
    }
  };

  const handleViewChange = async (type) => {
    setView(type);
    if (type !== "dashboard") {
      await fetchReports(type);
    }
  };

  if (loading || loggingOut) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-gray-700 font-semibold animate-pulse">
            {loggingOut ? "Logging out..." : "Loading dashboard..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome, {hodDisplayName()}
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition shadow"
        >
          Logout
        </button>
      </header>

      <nav className="mb-6 flex gap-4 flex-wrap">
        {["dashboard", "individual", "church", "group"].map((tab) => (
          <button
            key={tab}
            onClick={() => handleViewChange(tab)}
            className={`px-4 py-2 rounded transition shadow-sm font-medium ${
              view === tab
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {tab === "dashboard" ? "Dashboard" : `${tab.charAt(0).toUpperCase() + tab.slice(1)} Reports`}
          </button>
        ))}
      </nav>

      {view === "dashboard" && (
        <>
          <section className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Total Giving for Your Arm
            </h2>
            <div className="text-3xl font-bold text-indigo-600">
              ${totalGiving.toLocaleString()}
            </div>
          </section>

          <section className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card title="Top Partnering Individuals" data={topIndividuals} />
            <Card title="Top Partnering Churches" data={topChurches} />
            <Card title="Top Partnering Groups" data={topGroups} />
          </section>
        </>
      )}

      {view !== "dashboard" && (
        <section className="bg-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            {view.charAt(0).toUpperCase() + view.slice(1)} Reports
          </h2>

          {reportsLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-6 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          ) : (
            <table className="w-full table-auto border-collapse border border-gray-300 text-sm">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border px-2 py-1">#</th>
                  <th className="border px-2 py-1">Name</th>
                  <th className="border px-2 py-1">Total Giving</th>
                </tr>
              </thead>
              <tbody>
                {reportsData.length > 0 ? (
                  reportsData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="border px-2 py-1">{idx + 1}</td>
                      <td className="border px-2 py-1">{item.name}</td>
                      <td className="border px-2 py-1">${item.total || 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border px-2 py-1 text-center" colSpan={3}>
                      No data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}

// Reusable Card component
function Card({ title, data }) {
  return (
    <div className="bg-white p-4 rounded shadow flex flex-col hover:shadow-lg transition">
      <h3 className="font-semibold mb-2 text-gray-800">{title}</h3>
      <ul className="text-sm max-h-60 overflow-y-auto space-y-1">
        {data.length > 0 ? (
          data.map((item, idx) => (
            <li key={idx} className="py-1 px-2 rounded hover:bg-gray-50 transition">
              {idx + 1}. {item.name} - ${item.total || 0}
            </li>
          ))
        ) : (
          <li>No data</li>
        )}
      </ul>
    </div>
  );
}
