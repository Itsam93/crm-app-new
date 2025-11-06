import { useState, useEffect } from "react";
import { givingService } from "../../services/givingService";
import { Toaster, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function PartnershipManagement() {
  const [activeTab, setActiveTab] = useState("daily");
  const [givings, setGivings] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [newGiving, setNewGiving] = useState({
    memberName: "",
    amount: "",
    partnershipArm: "Rhapsody",
    date: "",
  });
  const [bulkFile, setBulkFile] = useState(null);
  const [reportType, setReportType] = useState("individual");
  const [filterText, setFilterText] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });

  // =========================
  // FETCH DAILY GIVINGS
  // =========================
  const fetchGivings = async () => {
    setLoading(true);
    try {
      const res = await givingService.getAll();
      setGivings(Array.isArray(res) ? res : res?.data || []);
    } catch (err) {
      toast.error("Failed to fetch givings");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "daily") fetchGivings();
  }, [activeTab]);

  // =========================
  // ADD DAILY GIVING
  // =========================
  const handleDailySubmit = async (e) => {
    e.preventDefault();

    if (!newGiving.memberName || !newGiving.amount) {
      return toast.error("Member name and amount are required");
    }

    try {
      let armValue = "Rhapsody";
      if (newGiving.partnershipArm === "Healing") armValue = "Healing School";
      if (newGiving.partnershipArm === "Ministry") armValue = "Ministry Programs";

      const payload = {
        memberName: newGiving.memberName,
        amount: Number(newGiving.amount),
        arm: armValue,
        date: newGiving.date ? new Date(newGiving.date).toISOString() : undefined,
      };

      console.log("Submitting payload:", payload);

      await givingService.add(payload);
      toast.success("Giving added successfully");
      fetchGivings();
      setModalOpen(false);
      setNewGiving({ memberName: "", amount: "", partnershipArm: "Rhapsody", date: "" });
    } catch (err) {
      console.error("Error adding giving:", err.response || err);
      toast.error(err.response?.data?.message || "Failed to add giving");
    }
  };

  // =========================
  // BULK UPLOAD
  // =========================
  const handleBulkUpload = async () => {
    if (!bulkFile) return toast.error("Select a file first");

    const formData = new FormData();
    formData.append("file", bulkFile);

    try {
      const res = await givingService.bulkUpload(formData);
      toast.success("Bulk upload completed");
      if (res?.summary) {
        toast.success(
          `Members: ${res.summary.createdMembers}, Givings: ${res.summary.createdGivings}, Duplicates: ${res.summary.duplicates}`
        );
      }
      setBulkFile(null);
      fetchGivings();
    } catch (err) {
      toast.error(err.message || "Bulk upload failed");
    }
  };

  // =========================
  // REPORTS
  // =========================
  const fetchReports = async (type) => {
    setReportType(type);
    setLoading(true);
    try {
      const res = await givingService.getReports(type);
      setReports(Array.isArray(res) ? res : res?.data || []);
    } catch (err) {
      toast.error("Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // SORTING
  // =========================
  const handleSort = (key, data, setter) => {
    const direction =
      sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc";

    const sorted = [...data].sort((a, b) => {
      const aVal = a[key] ?? "";
      const bVal = b[key] ?? "";
      if (aVal < bVal) return direction === "asc" ? -1 : 1;
      if (aVal > bVal) return direction === "asc" ? 1 : -1;
      return 0;
    });

    setter(sorted);
    setSortConfig({ key, direction });
  };

  // =========================
  // FILTERING (safe .toLowerCase)
  // =========================
  const filteredGivings = givings.filter((g) =>
    (g?.memberName || "").toLowerCase().includes(filterText.toLowerCase())
  );

  const filteredReports = reports.filter((r) => {
    const name = r?.name || r?.group?.name || r?.church?.name || "";
    return name.toLowerCase().includes(filterText.toLowerCase());
  });

  // =========================
  // EXPORT TO EXCEL
  // =========================
  const downloadCSV = (data, filename = "givings.xlsx") => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    saveAs(new Blob([buf], { type: "application/octet-stream" }), filename);
  };

  // =========================
  // RENDER
  // =========================
  return (
    <div className="p-6">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        Partnership Management (Givings)
      </h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        {["daily", "bulk", "reports"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              activeTab === tab
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {tab === "daily"
              ? "Daily Entry"
              : tab === "bulk"
              ? "Bulk Upload"
              : "Reports"}
          </button>
        ))}
      </div>

      {/* DAILY ENTRY */}
      {activeTab === "daily" && (
        <DailyEntryTab
          givings={filteredGivings}
          loading={loading}
          filterText={filterText}
          setFilterText={setFilterText}
          handleSort={handleSort}
          sortConfig={sortConfig}
          downloadCSV={downloadCSV}
          modalOpen={modalOpen}
          setModalOpen={setModalOpen}
          newGiving={newGiving}
          setNewGiving={setNewGiving}
          handleDailySubmit={handleDailySubmit}
        />
      )}

      {/* BULK UPLOAD */}
      {activeTab === "bulk" && (
        <BulkUploadTab
          bulkFile={bulkFile}
          setBulkFile={setBulkFile}
          handleBulkUpload={handleBulkUpload}
        />
      )}

      {/* REPORTS */}
      {activeTab === "reports" && (
        <ReportsTab
          reportType={reportType}
          setReportType={setReportType}
          filteredReports={filteredReports}
          filterText={filterText}
          setFilterText={setFilterText}
          loading={loading}
          downloadCSV={downloadCSV}
          fetchReports={fetchReports}
        />
      )}
    </div>
  );
}

// =========================
// Child Components
// =========================
const DailyEntryTab = ({
  givings,
  loading,
  filterText,
  setFilterText,
  handleSort,
  sortConfig,
  downloadCSV,
  modalOpen,
  setModalOpen,
  newGiving,
  setNewGiving,
  handleDailySubmit,
}) => (
  <div>
    <div className="flex justify-between mb-4">
      <input
        type="text"
        placeholder="Filter by member name..."
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
        className="px-3 py-2 border rounded-lg w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        onClick={() => downloadCSV(givings)}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Download CSV
      </button>
    </div>

    <button
      onClick={() => setModalOpen(true)}
      className="mb-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
    >
      Add Daily Giving
    </button>

    <motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  className="bg-white shadow-lg rounded-2xl overflow-x-auto border border-gray-200"
>
  {loading ? (
    <div className="p-6 text-center text-gray-500 font-medium">Loading...</div>
  ) : (
    <table className="min-w-full text-sm text-left text-gray-700 divide-y divide-gray-200">
      <thead className="bg-blue-50 text-gray-600 uppercase text-xs tracking-wider">
        <tr>
          <th
            className="px-6 py-3 text-left cursor-pointer select-none"
            onClick={() => handleSort("memberName", givings, () => {})}
          >
            Member Name{" "}
            {sortConfig.key === "memberName"
              ? sortConfig.direction === "asc"
                ? "↑"
                : "↓"
              : ""}
          </th>
          <th
            className="px-6 py-3 text-right cursor-pointer select-none"
            onClick={() => handleSort("amount", givings, () => {})}
          >
            Amount (₦){" "}
            {sortConfig.key === "amount"
              ? sortConfig.direction === "asc"
                ? "↑"
                : "↓"
              : ""}
          </th>
          <th className="px-6 py-3 text-left">Partnership Arm</th>
          <th className="px-6 py-3 text-left">Date</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-100">
        {givings.length === 0 ? (
          <tr>
            <td
              colSpan="4"
              className="px-6 py-6 text-center text-gray-500 font-medium"
            >
              No data found
            </td>
          </tr>
        ) : (
          givings.map((g, idx) => (
            <tr
              key={idx}
              className={`transition-colors duration-200 ${
                idx % 2 === 0 ? "bg-gray-50" : "bg-white"
              } hover:bg-blue-50`}
            >
              <td className="px-6 py-4 font-medium text-gray-800">
                {g.member?.name || g.memberName || "N/A"}
              </td>
              <td className="px-6 py-4 text-right text-gray-700 font-semibold">
                {Number(g.amount).toLocaleString()}
              </td>
              <td className="px-6 py-4 text-gray-700">
                {g.arm?.name || g.arm || g.partnershipArm || "N/A"}
              </td>
              <td className="px-6 py-4 text-gray-500">
                {g.date ? new Date(g.date).toLocaleDateString() : "N/A"}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  )}
</motion.div>


    {modalOpen && (
      <Modal
        title="Add Daily Giving"
        onClose={() => setModalOpen(false)}
        onSubmit={handleDailySubmit}
        newGiving={newGiving}
        setNewGiving={setNewGiving}
      />
    )}
  </div>
);

const BulkUploadTab = ({ bulkFile, setBulkFile, handleBulkUpload }) => (
  <div>
    <input
      type="file"
      accept=".xlsx,.xls,.csv"
      onChange={(e) => setBulkFile(e.target.files[0])}
      className="mb-4"
    />
    <button
      onClick={handleBulkUpload}
      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
    >
      Upload
    </button>
  </div>
);

const ReportsTab = ({ reportType, setReportType, filteredReports, filterText, setFilterText, loading, downloadCSV, fetchReports }) => (
  <div>
    <div className="flex gap-4 mb-4">
      {["individual", "group", "church"].map((t) => (
        <button
          key={t}
          className={`px-4 py-2 rounded-lg font-semibold ${
            reportType === t ? "bg-blue-600 text-white" : "bg-gray-100 hover:bg-gray-200"
          }`}
          onClick={() => fetchReports(t)}
        >
          {t.charAt(0).toUpperCase() + t.slice(1)}
        </button>
      ))}
    </div>

    <div className="flex justify-between mb-4">
      <input
        type="text"
        placeholder="Filter..."
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
        className="px-3 py-2 border rounded-lg w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        onClick={() => downloadCSV(filteredReports, `${reportType}_reports.xlsx`)}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Download CSV
      </button>
    </div>

    {loading ? (
      <p className="text-gray-500">Loading...</p>
    ) : (
      <div className="bg-white shadow rounded-2xl overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Total Givings (₦)</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan="2" className="px-4 py-6 text-center text-gray-500">
                  No data found
                </td>
              </tr>
            ) : (
              filteredReports.map((r, idx) => (
                <tr key={idx} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">{r?.name || r?.group?.name || r?.church?.name || "N/A"}</td>
                  <td className="px-4 py-3">{Number(r?.total || 0).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

const Modal = ({ title, onClose, onSubmit, newGiving, setNewGiving }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-md relative">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      <form className="space-y-4" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Member Name"
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={newGiving.memberName}
          onChange={(e) => setNewGiving({ ...newGiving, memberName: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Amount"
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={newGiving.amount}
          onChange={(e) => setNewGiving({ ...newGiving, amount: e.target.value })}
          required
        />
        <select
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={newGiving.partnershipArm}
          onChange={(e) => setNewGiving({ ...newGiving, partnershipArm: e.target.value })}
        >
          <option value="Rhapsody">Rhapsody</option>
          <option value="Healing">Healing</option>
          <option value="Ministry">Ministry</option>
        </select>
        <input
          type="date"
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={newGiving.date}
          onChange={(e) => setNewGiving({ ...newGiving, date: e.target.value })}
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
            Add
          </button>
        </div>
      </form>
    </div>
  </div>
);
