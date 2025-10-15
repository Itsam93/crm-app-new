import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PartnerService } from "../../services/api";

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
    const fetchDashboardData = async () => {
      try {
        // Fetch all partners and calculate summary safely
        const partners = await PartnerService.getAll();

        const healing = partners.filter(p => p.partnershipArm === "Healing School").length;
        const rhapsody = partners.filter(p => p.partnershipArm === "Rhapsody").length;
        const ministry = partners.filter(p => p.partnershipArm === "Ministry Programs").length;

        setSummary({
          totalPartners: partners.length,
          healing,
          rhapsody,
          ministry,
        });

        // Sort recent by newest date first and take last 10
        const sortedRecent = partners
          .slice()
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10)
          .map(p => ({
            fullName: p.fullName || "N/A",
            church: p.church || "N/A",
            partnershipArm: p.partnershipArm || "N/A",
            amount: Number(p.amount || 0),
            date: p.createdAt || null,
          }));

        setRecent(sortedRecent);
      } catch (err) {
        console.error("Error fetching admin dashboard data:", err);
        setError("Failed to load dashboard data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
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
