// src/pages/hod/HODGivings.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AuthService } from "../../services/AuthService";
import { PartnerService } from "../../services/PartnerService"; 
export default function HODGivings() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 30;

  // ✅ Get the HOD's arm from stored role
  const role = AuthService.getRole(); 
  const armMap = {
    healing_hod: "Healing School",
    rhapsody_hod: "Rhapsody",
    ministry_hod: "Ministry",
  };
  const armName = armMap[role?.toLowerCase()] || "Healing School";

  // ✅ Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await PartnerService.getByArm(armName);

        // ✅ Safely extract array
        const records = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        setData(records);
      } catch (err) {
        console.error("Error fetching HOD givings:", err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [armName]);

  // ✅ Pagination (safe)
  const safeData = Array.isArray(data) ? data : [];
  const paginatedData = safeData.slice((page - 1) * limit, page * limit);
  const totalPages = Math.ceil(safeData.length / limit);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6 text-gray-800">
        {armName} Partnership Givings
      </h1>

      {/* Table */}
      <motion.div
        key={armName}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white shadow rounded-2xl overflow-x-auto"
      >
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading...</div>
        ) : (
          <table className="w-full text-sm text-left text-gray-700">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Church</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3 text-right">Amount Given (₦)</th>
                <th className="px-4 py-3 text-right">Last Giving Date</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-6 text-center text-gray-500"
                  >
                    No data found
                  </td>
                </tr>
              ) : (
                paginatedData.map((partner, idx) => (
                  <tr
                    key={idx}
                    className="border-b hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">{partner.fullName}</td>
                    <td className="px-4 py-3">{partner.church}</td>
                    <td className="px-4 py-3">{partner.group}</td>
                    <td className="px-4 py-3 text-right">
                      ₦{partner.totalAmount?.toLocaleString() || 0}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {partner.lastDate
                        ? new Date(partner.lastDate).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50"
          >
            Previous
          </button>
          <p className="text-gray-600">
            Page {page} of {totalPages}
          </p>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
