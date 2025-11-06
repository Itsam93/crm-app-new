import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminService } from "../../services/adminService";
import { Server, Users, FileText, Box, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { AuthService } from "../../services/authService";

const StatCard = ({ title, value, description, onClick, icon }) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.98 }}
    className="flex flex-col items-start p-5 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all w-full text-left border border-gray-100"
  >
    <div className="flex items-center gap-4">
      <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl shadow-sm">
        {icon}
      </div>
      <div>
        <div className="text-sm text-gray-500">{title}</div>
        <div className="text-2xl font-bold text-gray-800 mt-1">{value}</div>
        {description && (
          <div className="mt-2 text-xs text-gray-400">{description}</div>
        )}
      </div>
    </div>
  </motion.button>
);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchSummary = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await AdminService.getSummary();
      setSummary(data);
    } catch (err) {
      console.error("Error fetching admin summary:", err);
      setError("Unable to load dashboard. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleLogout = () => {
    AuthService.logout();
  };

  return (
    <div className="p-8 min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-white/70 backdrop-blur-sm">
          <div className="flex flex-col items-center animate-pulse">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-700 font-medium">Loading dashboard...</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button
            onClick={fetchSummary}
            className="text-sm font-semibold underline hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && !summary && (
        <div className="text-center text-gray-400 mt-12 italic">
          No dashboard data available yet.
        </div>
      )}

      {/* Dashboard Cards */}
      {summary && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <StatCard
              title="Group Management"
              value={summary?.totalGroups ?? "—"}
              description="Manage and monitor all groups"
              onClick={() => navigate("/admin/groups")}
              icon={<Server size={22} className="text-blue-600" />}
            />

            <StatCard
              title="Church Management"
              value={summary?.totalChurches ?? "—"}
              description="Churches under the zone"
              onClick={() => navigate("/admin/churches")}
              icon={<Users size={22} className="text-green-600" />}
            />

            <StatCard
              title="Member Management"
              value={summary?.totalMembers ?? "—"}
              description="Registered active members"
              onClick={() => navigate("/admin/members")}
              icon={<Box size={22} className="text-purple-600" />}
            />

            <StatCard
              title="Partnership Management"
              value={
                summary?.totalGivingsAmount
                  ? `₦${Number(summary.totalGivingsAmount).toLocaleString()}`
                  : "—"
              }
              description={`${summary?.totalGivingsCount ?? 0} givings recorded`}
              onClick={() => navigate("/admin/partnership")}
              icon={<FileText size={22} className="text-red-600" />}
            />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate("/admin/givings/new")}
              className="py-3 px-4 rounded-xl bg-green-600 text-white font-semibold shadow hover:bg-green-700"
            >
              + Add Giving
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate("/admin/givings/bulk")}
              className="py-3 px-4 rounded-xl bg-indigo-600 text-white font-semibold shadow hover:bg-indigo-700"
            >
              Bulk Upload
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate("/admin/reports")}
              className="py-3 px-4 rounded-xl bg-gray-200 text-gray-900 font-semibold shadow hover:bg-gray-300"
            >
              View Reports
            </motion.button>
          </div>
        </>
      )}
    </div>
  );
}
