import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Server,
  Users,
  FileText,
  Box,
  Gift,
  Calendar,
  LogOut,
  RefreshCcw,
} from "lucide-react";
import { AdminService } from "../../services/adminService";
import { AuthService } from "../../services/authService";

const StatCard = ({ title, value, description, icon, onClick, color }) => {
  const CardTag = onClick ? motion.button : motion.div; // 👈 button only if clickable

  return (
    <CardTag
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`flex flex-col p-5 bg-white rounded-2xl shadow-md hover:shadow-lg transition w-full text-left border border-gray-100 ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 ${color} rounded-xl shadow-sm`}>{icon}</div>
        <div>
          <div className="text-sm text-gray-500">{title}</div>
          <div className="text-2xl font-bold text-gray-800 mt-1">{value}</div>
          <div className="mt-2 text-xs text-gray-400">{description}</div>
        </div>
      </div>
    </CardTag>
  );
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAmount, setShowAmount] = useState(true);
  const [birthdays, setBirthdays] = useState([]);
  const [recentGivings, setRecentGivings] = useState([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const [summaryData, birthdayData] = await Promise.all([
        AdminService.getSummary(),
        AdminService.getUpcomingBirthdays(),
      ]);

      setSummary(summaryData);
      setBirthdays(birthdayData || []);

      // Optional: If you add this API later
      if (AdminService.getRecentGivings) {
        const givingsData = await AdminService.getRecentGivings();
        setRecentGivings(givingsData || []);
      }
    } catch (err) {
      console.error("❌ Error fetching admin dashboard:", err);
      setError("Unable to load dashboard data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    AuthService.logout();
    navigate("/login");
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="p-8 min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <div className="flex gap-3">
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition"
          >
            <RefreshCcw size={16} />
            Refresh
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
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

      {/* Error Message */}
      {error && (
        <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button
            onClick={fetchDashboardData}
            className="text-sm font-semibold underline hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard
            title="Group Management"
            value={summary.totalGroups ?? "—"}
            description="Total groups in the zone"
            onClick={() => navigate("/admin/groups")}
            icon={<Server size={22} className="text-blue-600" />}
            color="bg-blue-100"
          />
          <StatCard
            title="Church Management"
            value={summary.totalChurches ?? "—"}
            description="Registered churches"
            onClick={() => navigate("/admin/churches")}
            icon={<Users size={22} className="text-green-600" />}
            color="bg-green-100"
          />
          <StatCard
            title="Member Management"
            value={summary.totalMembers ?? "—"}
            description="Active members"
            onClick={() => navigate("/admin/members")}
            icon={<Box size={22} className="text-purple-600" />}
            color="bg-purple-100"
          />
          <div className="relative">
  <StatCard
    title="Partnership Management"
    value={
      showAmount && summary?.totalGivingsAmount
        ? `₦${Number(summary.totalGivingsAmount).toLocaleString()}`
        : "••••••"
    }
    description={`${summary?.totalGivingsCount ?? 0} givings recorded`}
    onClick={() => navigate("/admin/partnership")}
    icon={<FileText size={22} className="text-red-600" />}
    color="bg-red-100"
  />

  {/* 👇 Overlay toggle button */}
  <button
    type="button"
    onClick={() => setShowAmount((prev) => !prev)}
    className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm text-gray-600 text-xs px-2 py-1 rounded-md shadow hover:bg-white transition"
  >
    {showAmount ? "🙈" : "👁"}
  </button>
</div>
        </div>
      )}

      {/* Birthdays & Givings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Birthdays */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Gift size={18} className="text-pink-600" />
              Upcoming Birthdays
            </h2>
            <Calendar size={16} className="text-gray-400" />
          </div>

          {birthdays.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {birthdays.map((b, i) => (
                <li
                  key={i}
                  className="py-2 flex justify-between items-center hover:bg-pink-50/40 rounded-lg px-2 transition"
                >
                  <div>
                    <p className="font-medium text-gray-700">{b.name}</p>
                    {b.group?.name && (
                      <p className="text-xs text-gray-500">
                        {b.group.name} • {b.church?.name || "—"}
                      </p>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">{formatDate(b.birthday)} 🎉</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 italic text-sm">No upcoming birthdays 🎂</p>
          )}
        </motion.div>

        {/* Recent Givings */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FileText size={18} className="text-indigo-600" />
            Recent Givings
          </h2>
          {recentGivings.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {recentGivings.slice(0, 5).map((g, i) => (
                <li key={i} className="py-2 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-700">{g.memberName}</p>
                    <p className="text-xs text-gray-500">{g.partnershipArm}</p>
                  </div>
                  <span className="text-sm font-semibold text-green-600">
                    ₦{Number(g.amount).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 italic text-sm">No recent givings yet 💸</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
