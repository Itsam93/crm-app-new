import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AdminService } from "../../services/adminService";

export default function GroupForm({ onAdd, loading, initialGroup, onCancelEdit }) {
  const [groupName, setGroupName] = useState(initialGroup?.group_name || "");
  const [pastors, setPastors] = useState([]);
  const [selectedPastor, setSelectedPastor] = useState(initialGroup?.pastor?._id || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 🔹 Update form when editing a different group
  useEffect(() => {
    setGroupName(initialGroup?.group_name || "");
    setSelectedPastor(initialGroup?.pastor?._id || "");
  }, [initialGroup]);

  // 🔹 Fetch available pastors
  useEffect(() => {
    const fetchPastors = async () => {
      try {
        const res = await AdminService.getMembers();
        const pastorList = res.filter((m) => m.role === "pastor");
        setPastors(pastorList);
      } catch (err) {
        console.error("Error fetching pastors:", err);
      }
    };
    fetchPastors();
  }, []);

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!groupName.trim()) {
    setError("Group name cannot be empty.");
    return;
  }

  setError("");
  setSubmitting(true);

  // ✅ Ensure pastor is null if not selected
  const payload = {
    group_name: groupName.trim(),
    pastor: selectedPastor && selectedPastor !== "" ? selectedPastor : null,
  };

  try {
    if (typeof onAdd === "function") {
      await onAdd(payload);
    } else {
      await AdminService.createGroup(payload);
    }

    setGroupName("");
    setSelectedPastor("");
  } catch (err) {
    console.error("Error adding/updating group:", err);
    setError(
      err.response?.data?.message || "Failed to add group. Please try again."
    );
  } finally {
    setSubmitting(false);
  }
};


  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-center gap-3 bg-white px-4 py-3 rounded-xl shadow-sm border border-gray-200 mb-4"
    >
      {/* Group Name Input */}
      <input
        type="text"
        placeholder="Enter group name"
        className={`border rounded-lg px-3 py-2 w-60 focus:outline-none focus:ring-2 ${
          error ? "border-red-400 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
        }`}
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        disabled={loading || submitting}
      />

      {/* Pastor Dropdown */}
      <select
        value={selectedPastor}
        onChange={(e) => setSelectedPastor(e.target.value)}
        disabled={loading || submitting}
        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
      >
        <option value="">-- Assign Pastor (optional) --</option>
        {pastors.map((pastor) => (
          <option key={pastor._id} value={pastor._id}>
            {pastor.full_name || pastor.name || pastor.email}
          </option>
        ))}
      </select>

      {/* Submit Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        type="submit"
        disabled={loading || submitting}
        className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {loading || submitting ? "Saving..." : initialGroup ? "Update Group" : "Add Group"}
      </motion.button>

      {/* Cancel Edit Button */}
      {initialGroup && onCancelEdit && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={onCancelEdit}
          disabled={loading || submitting}
          className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 disabled:opacity-50"
        >
          Cancel
        </motion.button>
      )}

      {/* Error Message */}
      {error && <span className="text-red-500 text-sm ml-2">{error}</span>}
    </form>
  );
}
