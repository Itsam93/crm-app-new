import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function GroupTable({ groups, onDelete }) {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-gray-50 p-6">
      {/* 🔙 Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="fixed top-4 left-4 z-50 px-4 py-2 bg-gray-200 text-gray-700 rounded shadow hover:bg-gray-300 transition"
      >
        ← Back
      </button>

      {/* 📊 Groups Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-md border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-gray-700 font-semibold">Group Name</th>
              <th className="p-3 text-gray-700 font-semibold">Assigned Pastor</th>
              <th className="p-3 text-gray-700 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {groups.length > 0 ? (
              groups.map((group) => {
                const groupId = group._id || group.id;
                const groupName = group.group_name || group.name || "—";
                const pastorName =
                  group.pastor?.full_name ||
                  group.pastor?.name ||
                  group.pastor?.email ||
                  "—";

                return (
                  <motion.tr
                    key={groupId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-3 font-medium text-gray-800">{groupName}</td>
                    <td className="p-3 text-gray-600">{pastorName}</td>
                    <td className="p-3">
                      <button
                        onClick={() => {
                          if (groupId) onDelete(groupId);
                        }}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </motion.tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-400 italic">
                  No groups found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
