import { useEffect, useState } from "react";
import axios from "axios";
import { PlusCircle, Edit3, Trash2, X } from "lucide-react";

export default function Church() {
  const [churches, setChurches] = useState([]);
  const [groups, setGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    group: "",
    pastorName: "",
    location: "",
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
  };

  // ✅ Fetch churches & groups on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [churchRes, groupRes] = await Promise.all([
        axios.get(`${API_BASE}/admin/churches`, axiosConfig),
        axios.get(`${API_BASE}/admin/groups`, axiosConfig),
      ]);

      setChurches(Array.isArray(churchRes.data) ? churchRes.data : []);
      setGroups(Array.isArray(groupRes.data) ? groupRes.data : []);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      alert(err.response?.data?.message || "Error fetching data");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: formData.name.trim(),
        group: formData.group, // store group ID
        pastorName: formData.pastorName.trim(),
        location: formData.location.trim(),
      };

      if (editId) {
        await axios.put(
          `${API_BASE}/admin/churches/${editId}`,
          payload,
          axiosConfig
        );
      } else {
        await axios.post(`${API_BASE}/admin/churches/`, payload, axiosConfig);
      }

      await fetchData();
      handleCloseModal();
    } catch (err) {
      console.error("❌ Error saving church:", err);
      alert(err.response?.data?.message || "Error saving church");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this church?")) return;
    try {
      await axios.delete(`${API_BASE}/admin/churches/${id}`, axiosConfig);
      await fetchData();
    } catch (err) {
      console.error("❌ Error deleting church:", err);
      alert(err.response?.data?.message || "Error deleting church");
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditId(null);
    setFormData({ name: "", group: "", pastorName: "", location: "" });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Church Management</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all"
        >
          <PlusCircle size={18} /> Add Church
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl shadow-md bg-white">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-100 text-gray-600 uppercase">
            <tr>
              <th className="py-3 px-4 text-left">Church Name</th>
              <th className="py-3 px-4 text-left">Group</th>
              <th className="py-3 px-4 text-left">Pastor</th>
              <th className="py-3 px-4 text-left">Location</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {churches.length > 0 ? (
              churches.map((ch) => (
                <tr key={ch._id} className="border-b hover:bg-gray-50 transition">
                  <td className="py-3 px-4">{ch.name}</td>
                  <td className="py-3 px-4">{ch.group?.group_name || "-"}</td>
                  <td className="py-3 px-4">{ch.pastorName || "-"}</td>
                  <td className="py-3 px-4">{ch.location || "-"}</td>
                  <td className="py-3 px-4 text-center space-x-2">
                    <button
                      onClick={() => {
                        setEditId(ch._id);
                        setFormData({
                          name: ch.name,
                          group: ch.group?._id || "",
                          pastorName: ch.pastorName || "",
                          location: ch.location || "",
                        });
                        setShowModal(true);
                      }}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(ch._id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500 italic">
                  No churches found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg relative">
            <button
              onClick={handleCloseModal}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>

            <h2 className="text-lg font-semibold mb-4 border-b pb-2">
              {editId ? "Edit Church" : "Add Church"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Church Name *"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <select
                value={formData.group}
                onChange={(e) => setFormData({ ...formData, group: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Select Group</option>
                {groups.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.group_name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Pastor Name"
                value={formData.pastorName}
                onChange={(e) =>
                  setFormData({ ...formData, pastorName: e.target.value })
                }
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-4 py-2 rounded-lg text-white ${
                    loading
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  } transition`}
                >
                  {loading ? "Saving..." : editId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
