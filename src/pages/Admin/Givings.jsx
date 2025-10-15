import { useEffect, useState } from "react";
import { PartnerService } from "../../services/api"; 
import { motion } from "framer-motion";

const partnershipArms = ["Healing School", "Rhapsody", "Ministry"];

export default function Givings() {
  const [activeTab, setActiveTab] = useState("Healing School");
  const [data, setData] = useState([]);
  const [totals, setTotals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 30;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === "Totals") {
          const res = await PartnerService.getTotalGivings();
          setTotals(res.data);
        } else {
          const res = await PartnerService.getByArm(activeTab);
          setData(res.data);
        }
      } catch (err) {
        console.error("Error loading givings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const paginatedData =
    activeTab === "Totals"
      ? totals.slice((page - 1) * limit, page * limit)
      : data.slice((page - 1) * limit, page * limit);

  const totalPages =
    activeTab === "Totals"
      ? Math.ceil(totals.length / limit)
      : Math.ceil(data.length / limit);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6 text-gray-800">
        Partnership Givings
      </h1>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {partnershipArms.map((arm) => (
          <button
            key={arm}
            onClick={() => handleTabChange(arm)}
            className={`px-4 py-2 rounded-2xl font-medium transition ${
              activeTab === arm
                ? "bg-blue-600 text-white shadow"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {arm} Partnership
          </button>
        ))}
        <button
          onClick={() => handleTabChange("Totals")}
          className={`px-4 py-2 rounded-2xl font-medium transition ${
            activeTab === "Totals"
              ? "bg-blue-600 text-white shadow"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Total Givings
        </button>
      </div>

      {/* Table */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white shadow rounded-2xl overflow-x-auto"
      >
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading...</div>
        ) : activeTab === "Totals" ? (
          <TotalsTable data={paginatedData} />
        ) : (
          <ArmTable data={paginatedData} />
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

/* ======= ARM TABLE ======= */
function ArmTable({ data }) {
  return (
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
        {data.length === 0 ? (
          <tr>
            <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
              No data found
            </td>
          </tr>
        ) : (
          data.map((partner, idx) => (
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
  );
}

/* ======= TOTAL TABLE ======= */
function TotalsTable({ data }) {
  return (
    <table className="w-full text-sm text-left text-gray-700">
      <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
        <tr>
          <th className="px-4 py-3">Full Name</th>
          <th className="px-4 py-3">Church</th>
          <th className="px-4 py-3 text-right">Total Partnership (₦)</th>
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr>
            <td colSpan="3" className="px-4 py-6 text-center text-gray-500">
              No data found
            </td>
          </tr>
        ) : (
          data.map((partner, idx) => (
            <tr
              key={idx}
              className="border-b hover:bg-gray-50 transition-colors"
            >
              <td className="px-4 py-3">{partner.fullName}</td>
              <td className="px-4 py-3">{partner.church}</td>
              <td className="px-4 py-3 text-right">
                ₦{partner.totalAmount?.toLocaleString() || 0}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
