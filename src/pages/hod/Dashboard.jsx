import { useEffect, useState } from "react";
import { PartnerService, AuthService } from "../services/api";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";

export default function HODDashboard() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const limit = 25; // rows per page

  // Determine HOD arm from role
  const role = AuthService.getRole(); // HealingHOD, RhapsodyHOD, MinistryHOD
  const armMap = {
    HealingHOD: "Healing School",
    RhapsodyHOD: "Rhapsody",
    MinistryHOD: "Ministry",
  };
  const armName = armMap[role] || "Unknown Arm";

  // Fetch partner data for the arm
  useEffect(() => {
    const fetchPartners = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await PartnerService.getByArm(armName);
        if (res.data) setPartners(res.data);
        else setPartners([]);
      } catch (err) {
        console.error("Error fetching HOD data:", err);
        setError("Failed to load data. Please try again.");
        toast.error("Error fetching data for HOD dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchPartners();
  }, [armName]);

  // Pagination logic
  const totalPages = Math.ceil(partners.length / limit);
  const paginatedData = partners.slice((page - 1) * limit, page * limit);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-semibold text-gray-800 mb-6">
        {armName} Partnership Dashboard
      </h1>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading data...</div>
      ) : error ? (
        <div className="text-center py-12 text-red-500">{error}</div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="overflow-x-auto bg-white shadow rounded-2xl"
          >
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Church</th>
                  <th className="px-4 py-3">Group</th>
                  <th className="px-4 py-3 text-right">Total Giving (₦)</th>
                  <th className="px-4 py-3 text-right">Last Giving Date</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                      No data found
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((partner, idx) => (
                    <tr
                      key={partner._id || idx}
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
        </>
      )}
    </div>
  );
}
