import { useState, useEffect } from "react";
import { AdminService } from "../../services/adminService";
import GroupForm from "./GroupForm";
import { motion } from "framer-motion";

export default function Group() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingGroup, setEditingGroup] = useState(null);

  // 🔹 Fetch all groups
  const fetchGroups = async () => {
    try {
      setLoading(true);
      const data = await AdminService.getGroups();
      setGroups(data);
    } catch (err) {
      console.error("Error fetching groups:", err);
      setError("Failed to load groups.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  // 🔹 Add a new group
  const handleAddGroup = async (groupData) => {
    try {
      setLoading(true);
      if (editingGroup) {
        // Update existing group
        await AdminService.updateGroup(editingGroup._id, groupData);
        setEditingGroup(null); // reset editing state
      } else {
        // Create new group
        await AdminService.createGroup(groupData);
      }
      await fetchGroups();
    } catch (err) {
      console.error("Error adding/updating group:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Delete a group
  const handleDeleteGroup = async (id) => {
    if (!window.confirm("Are you sure you want to delete this group?")) return;
    try {
      setLoading(true);
      await AdminService.deleteGroup(id);
      setGroups((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      console.error("Error deleting group:", err);
      setError("Failed to delete group.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Edit a group
  const handleEditGroup = (group) => {
    setEditingGroup(group);
    window.scrollTo({ top: 0, behavior: "smooth" }); // scroll to form
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">
        {editingGroup ? "Edit Group" : "Manage Groups"}
      </h2>

      {/* Group Form */}
      <GroupForm
        onAdd={handleAddGroup}
        loading={loading}
        initialGroup={editingGroup}
      />

      {/* Error Message */}
      {error && <div className="text-red-500 mb-2">{error}</div>}

      {/* Group List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((group) => (
          <motion.div
            key={group._id}
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex justify-between items-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <p className="font-medium">{group.group_name}</p>
              <p className="text-sm text-gray-500">
                Pastor: {group.pastor?.full_name || "Not assigned"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEditGroup(group)}
                className="text-blue-600 hover:text-blue-800 font-semibold"
              >
                Edit
              </button>
              <button
                onClick={() => handleDeleteGroup(group._id)}
                className="text-red-600 hover:text-red-800 font-semibold"
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* No groups */}
      {groups.length === 0 && !loading && (
        <p className="text-gray-500 mt-4">No groups available.</p>
      )}
    </div>
  );
}
