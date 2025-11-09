import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import { AuthService } from "../../services/authService";
import api from "../../services/api";

const HOD_ROLES = ["healing_hod", "rhapsody_hod", "ministry_hod"];

export default function HodDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [givings, setGivings] = useState([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [partnershipArm, setPartnershipArm] = useState("");
  const [hodId, setHodId] = useState("");

  // Fetch HOD-specific givings
  const fetchGivings = useCallback(async () => {
    setLoading(true);
    try {
      const headers = AuthService.getAuthHeader();
      let url = `/givings/reports?hodId=${hodId}&partnershipArm=${partnershipArm}`;
      if (dateFrom) url += `&from=${dateFrom}`;
      if (dateTo) url += `&to=${dateTo}`;

      const res = await api.get(url, { headers });
      setGivings(res.data || []);
    } catch (err) {
      console.error("❌ Error fetching givings:", err.response || err);
      if ([401, 403].includes(err.response?.status)) {
        AuthService.logout();
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, partnershipArm, hodId, navigate]);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        AuthService.logout();
        return navigate("/login", { replace: true });
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const res = await api.get("/auth/verify", { headers });
        const { id, role } = res.data.user;
        const roleLower = role.toLowerCase();

        if (!HOD_ROLES.includes(roleLower)) {
          AuthService.logout();
          return navigate("/login", { replace: true });
        }

        setHodId(id);
        localStorage.setItem("userId", id);
        localStorage.setItem("role", roleLower);

        const arm = roleLower.split("_")[0];
        setPartnershipArm(arm);

        fetchGivings();
      } catch (err) {
        console.error("❌ Verification failed:", err.response || err);
        AuthService.logout();
        navigate("/login", { replace: true });
      }
    };
    init();
  }, [fetchGivings, navigate]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      setLoggingOut(true);
      setTimeout(() => {
        AuthService.logout();
        navigate("/login", { replace: true });
      }, 500);
    }
  };

  const handleExport = () => {
    if (!givings.length) return alert("No data to export.");
    const worksheet = XLSX.utils.json_to_sheet(
      givings.map((g, i) => ({
        "#": i + 1,
        Name: g.name,
        Church: g.church?.name || "-",
        Group: g.group?.name || "-",
        [partnershipArm.charAt(0).toUpperCase() + partnershipArm.slice(1)]: g[partnershipArm] || 0,
        "Grand Total": g.grandTotal || 0,
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Givings");
    const wbout = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      `${partnershipArm}-givings.xlsx`
    );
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
          Welcome, {partnershipArm.charAt(0).toUpperCase() + partnershipArm.slice(1)} HOD
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition shadow"
        >
          Logout
        </button>
      </header>

      <section className="mb-4 flex gap-2 flex-wrap">
        <div>
          <label className="text-sm font-medium mr-1">From:</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="border rounded p-1"
          />
        </div>
        <div>
          <label className="text-sm font-medium mr-1">To:</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="border rounded p-1"
          />
        </div>
        <button
          onClick={fetchGivings}
          className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 transition"
        >
          Apply Date Filter
        </button>
      </section>

      <section className="bg-white p-4 rounded shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Givings Breakdown</h2>
          <button
            onClick={handleExport}
            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition shadow-sm"
          >
            Export Excel Sheet
          </button>
        </div>
        <table className="w-full border-collapse border border-gray-300 text-sm">
          <thead className="bg-gray-200">
            <tr>
              <th className="border px-2 py-1">#</th>
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Church</th>
              <th className="border px-2 py-1">Group</th>
              <th className="border px-2 py-1">{partnershipArm.charAt(0).toUpperCase() + partnershipArm.slice(1)}</th>
              <th className="border px-2 py-1">Grand Total</th>
            </tr>
          </thead>
          <tbody>
            {givings.length ? givings.map((g, i) => (
              <tr key={i} className="hover:bg-gray-50 transition">
                <td className="border px-2 py-1">{i + 1}</td>
                <td className="border px-2 py-1">{g.name}</td>
                <td className="border px-2 py-1">{g.church?.name || "-"}</td>
                <td className="border px-2 py-1">{g.group?.name || "-"}</td>
                <td className="border px-2 py-1">₦{(g[partnershipArm] || 0).toLocaleString()}</td>
                <td className="border px-2 py-1">₦{(g.grandTotal || 0).toLocaleString()}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="text-center py-4 text-gray-500">
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
