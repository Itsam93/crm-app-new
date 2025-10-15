import { useEffect, useState } from "react";
import { PartnerService } from "../../services/api";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";

export default function ManagePartners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [form, setForm] = useState({
    fullName: "",
    church: "",
    group: "",
    zone: "",
    partnershipArm: "Healing School",
    amount: "",
    notes: "",
  });
  const [bulkFile, setBulkFile] = useState(null);

  const partnershipArms = ["Healing School", "Rhapsody", "Ministry Programs"];

  // Fetch partners safely
  const fetchPartners = async () => {
    setLoading(true);
    try {
      const res = await PartnerService.getAll();
      const data = Array.isArray(res.data) ? res.data : [];
      setPartners(data);
    } catch (err) {
      console.error("Error fetching partners:", err);
      toast.error("Failed to load partners");
      setPartners([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openEditModal = (partner) => {
    if (!partner) return;
    setEditingPartner(partner);
    setForm({
      fullName: partner.fullName || "",
      church: partner.church || "",
      group: partner.group || "",
      zone: partner.zone || "",
      partnershipArm: partner.partnershipArm || "Healing School",
      amount: partner.amount || "",
      notes: partner.notes || "",
    });
    setModalOpen(true);
  };

  const openAddModal = () => {
    setEditingPartner(null);
    setForm({
      fullName: "",
      church: "",
      group: "",
      zone: "North West Zone One",
      partnershipArm: "Healing School",
      amount: "",
      notes: "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName || !form.church || !form.partnershipArm || !form.amount) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      if (editingPartner?._id) {
        await PartnerService.update(editingPartner._id, form);
        toast.success("Partner updated successfully");
      } else {
        await PartnerService.create(form);
        toast.success("Partner added successfully");
      }
      setModalOpen(false);
      fetchPartners();
    } catch (err) {
      console.error(err);
      toast.error("Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!id || !confirm("Are you sure you want to delete this partner?")) return;
    try {
      await PartnerService.delete(id);
      toast.success("Partner deleted successfully");
      fetchPartners();
    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
    }
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) {
      toast.error("Please select a file");
      return;
    }
    const formData = new FormData();
    formData.append("file", bulkFile);

    try {
      await PartnerService.bulkUpload(formData);
      toast.success("Bulk upload successful");
      setBulkFile(null);
      fetchPartners();
    } catch (err) {
      console.error(err);
      toast.error("Bulk upload failed");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6 text-gray-800">Manage Partners</h1>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
        >
          Add Partner
        </button>

        <input
          type="file"
          onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
          className="px-2 py-1 border rounded-lg"
        />
        <button
          onClick={handleBulkUpload}
          className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
        >
          Bulk Upload
        </button>
      </div>

      {/* Partners Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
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
                <th className="px-4 py-3">Partnership Arm</th>
                <th className="px-4 py-3 text-right">Amount (₦)</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(partners) && partners.length > 0 ? (
                partners.map((partner) => (
                  <tr key={partner._id || Math.random()} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">{partner.fullName || "N/A"}</td>
                    <td className="px-4 py-3">{partner.church || "N/A"}</td>
                    <td className="px-4 py-3">{partner.group || "N/A"}</td>
                    <td className="px-4 py-3">{partner.partnershipArm || "N/A"}</td>
                    <td className="px-4 py-3 text-right">
                      ₦{Number(partner.amount || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      <button
                        onClick={() => openEditModal(partner)}
                        className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(partner._id)}
                        className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                    No partners found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </motion.div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-lg"
          >
            <h2 className="text-xl font-semibold mb-4">
              {editingPartner ? "Edit Partner" : "Add Partner"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="fullName"
                value={form.fullName || ""}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input
                type="text"
                name="church"
                value={form.church || ""}
                onChange={handleChange}
                placeholder="Church"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input
                type="text"
                name="group"
                value={form.group || ""}
                onChange={handleChange}
                placeholder="Group"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input
                type="text"
                name="zone"
                value={form.zone || ""}
                onChange={handleChange}
                placeholder="Zone"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <select
                name="partnershipArm"
                value={form.partnershipArm || "Healing School"}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              >
                {partnershipArms.map((arm) => (
                  <option key={arm} value={arm}>
                    {arm}
                  </option>
                ))}
              </select>
              <input
                type="number"
                name="amount"
                value={form.amount || ""}
                onChange={handleChange}
                placeholder="Amount"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <textarea
                name="notes"
                value={form.notes || ""}
                onChange={handleChange}
                placeholder="Notes (optional)"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  {editingPartner ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
