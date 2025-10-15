import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    totalPartners: 0,
    healing: 0,
    rhapsody: 0,
    ministry: 0,
  });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await api.get("/admin/summary");

        const dataSummary = res.data?.summary || {};
        setSummary({
          totalPartners: dataSummary.totalPartners || 0,
          healing: dataSummary.healing || 0,
          rhapsody: dataSummary.rhapsody || 0,
          ministry: dataSummary.ministry || 0,
        });

        // Map recent data safely
        const recentData = Array.isArray(res.data?.recent) ? res.data.recent : [];
        setRecent(
          recentData.map((r) => ({
            fullName: r.name || "N/A",
            church: r.church || "N/A",
            partnershipArm: r.arm || "N/A",
            amount: r.amount || 0,
            date: r.date || null,
          }))
        );
      } catch (err) {
        console.error("Error fetching admin summary:", err);
        setError("Failed to load admin data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading dashboard...</p>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500 text-lg">{error}</p>
      </div>
    );

  const summaryCards = [
    { title: "Total Partnerships", value: summary.totalPartners, color: "text-blue-700" },
    { title: "Healing Partnership", value: summary.healing, color: "text-green-600" },
    { title: "Rhapsody Partnership", value: summary.rhapsody, color: "text-purple-600" },
    { title: "Ministry Programs Partnership", value: summary.ministry, color: "text-orange-500", span: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <div className="flex items-center justify-between bg-blue-800 text-white p-4 shadow">
        <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        <div className="space-x-4">
          <button
            onClick={() => navigate("/admin/manage")}
            className="bg-white text-blue-700 px-3 py-1 rounded-lg font-semibold hover:bg-gray-100"
          >
            Manage Partners
          </button>
          <button
            onClick={() => navigate("/admin/reports")}
            className="bg-white text-blue-700 px-3 py-1 rounded-lg font-semibold hover:bg-gray-100"
          >
            Reports
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-600 px-3 py-1 rounded-lg font-semibold hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6">
        {summaryCards.map((card, idx) => (
          <div
            key={idx}
            className={`bg-white shadow rounded-2xl p-4 ${card.span ? "sm:col-span-3" : ""}`}
          >
            <h2 className="text-gray-600 text-sm">{card.title}</h2>
            <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Activities Table */}
      <div className="p-6">
        <h2 className="text-lg font-semibold mb-3 text-gray-700">Recent Partnership Entries</h2>
        <div className="bg-white rounded-2xl shadow overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-blue-800 text-white text-left">
                <th className="p-3">Name</th>
                <th className="p-3">Church</th>
                <th className="p-3">Arm</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {recent.length > 0 ? (
                recent.map((r, i) => (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    <td className="p-3">{r.fullName}</td>
                    <td className="p-3">{r.church}</td>
                    <td className="p-3">{r.partnershipArm}</td>
                    <td className="p-3">₦{r.amount.toLocaleString()}</td>
                    <td className="p-3">{r.date ? new Date(r.date).toLocaleDateString() : "N/A"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-400">
                    No recent partnership entries
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
