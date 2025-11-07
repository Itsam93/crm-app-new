import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { PlusCircle, Edit3, Trash2, Search } from "lucide-react";

const Members = () => {
  const [members, setMembers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [churches, setChurches] = useState([]);
  const [filteredChurches, setFilteredChurches] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [membersPerPage, setMembersPerPage] = useState(10);
  const [birthdayMonth, setBirthdayMonth] = useState(new Date().getMonth() + 1); 

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    birthday: "",
    kingschatId: "",
    group: "",
    church: "",
  });

  // Axios instance
  const token = localStorage.getItem("token");
  const authAxios = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resMembers, resChurches, resGroups] = await Promise.all([
        authAxios.get("/members"),
        authAxios.get("/admin/churches"),
        authAxios.get("/admin/groups"),
      ]);
      setMembers(resMembers.data);
      setChurches(resChurches.data);
      setGroups(resGroups.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      setLoading(false);
      alert("Failed to fetch members, groups, or churches.");
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
  if (formData.group) {
    setFilteredChurches(
      churches.filter((ch) =>
        (typeof ch.group === "object" ? ch.group._id : ch.group) === formData.group
      )
    );
  } else {
    setFilteredChurches([]);
    setFormData(prev => ({ ...prev, church: "" })); // clear selected church if group is cleared
  }
}, [formData.group, churches]);



  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await authAxios.put(`/members/${editId}`, formData);
      } else {
        await authAxios.post("/members", formData);
      }
      await fetchData();
      resetForm();
    } catch (err) {
      console.error("Error saving member:", err);
      alert(err.response?.data?.message || "Error saving member.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this member?")) return;
    try { await authAxios.delete(`/members/${id}`); fetchData(); }
    catch (err) { console.error("Error deleting member:", err); alert(err.response?.data?.message || "Error deleting member."); }
  };

  const resetForm = () => {
    setFormData({ name: "", phone: "", birthday: "", kingschatId: "", group: "", church: "" });
    setEditId(null);
    setShowModal(false);
  };

  const filteredMembers = useMemo(() => {
    return members
      .filter((m) => 
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.phone?.toLowerCase().includes(search.toLowerCase()) ||
        m.kingschatId?.toLowerCase().includes(search.toLowerCase())
      )
      .filter((m) => (groupFilter ? m.group?._id === groupFilter : true))
      .filter((m) => (churchFilter ? m.church?._id === churchFilter : true));
  }, [members, search, groupFilter, churchFilter]);

  const totalPages = Math.ceil(filteredMembers.length / membersPerPage);
  const indexOfLast = currentPage * membersPerPage;
  const indexOfFirst = indexOfLast - membersPerPage;
  const currentMembers = filteredMembers.slice(indexOfFirst, indexOfLast);
  const changePage = (page) => setCurrentPage(page);

  // Upcoming birthdays by selected month
  const upcomingBirthdays = members
    .filter((m) => m.birthday && new Date(m.birthday).getMonth() + 1 === birthdayMonth)
    .sort((a, b) => new Date(a.birthday) - new Date(b.birthday));

  if (loading) return <div className="p-6 text-gray-600">Loading members...</div>;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-semibold text-gray-800">Member Management</h1>
        <button onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700">
          <PlusCircle size={18} /> Add Member
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6 flex flex-wrap gap-3 items-center">
        <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-full md:w-1/3">
          <Search size={18} className="text-gray-500 mr-2" />
          <input
            type="text"
            placeholder="Search by name, phone, or KingsChat ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none w-full"
          />
        </div>

        <select value={groupFilter} onChange={(e) => { setGroupFilter(e.target.value); setChurchFilter(""); }} className="p-2 border rounded-lg w-full md:w-1/4">
          <option value="">Filter by Group</option>
          {groups.map((g) => (<option key={g._id} value={g._id}>{g.group_name || g.name}</option>))}
        </select>

        <select value={churchFilter} onChange={(e) => setChurchFilter(e.target.value)} className="p-2 border rounded-lg w-full md:w-1/4" disabled={!groupFilter}>
          <option value="">Filter by Church</option>
          {filteredChurches.map((ch) => (<option key={ch._id} value={ch._id}>{ch.name}</option>))}
        </select>

        <select value={membersPerPage} onChange={(e) => setMembersPerPage(Number(e.target.value))} className="p-2 border rounded-lg w-full md:w-1/6">
          {[5, 10, 20, 50].map((num) => (<option key={num} value={num}>{num} / page</option>))}
        </select>
      </div>

      {/* Upcoming Birthdays */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="font-semibold text-lg">Birthdays</h3>
          <select value={birthdayMonth} onChange={(e) => setBirthdayMonth(Number(e.target.value))} className="p-1 border rounded-lg">
            {[...Array(12)].map((_, i) => (
              <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('en-US', { month: 'long' })}</option>
            ))}
          </select>
        </div>
        {upcomingBirthdays.length > 0 ? (
          <ul className="list-disc list-inside text-gray-700">
            {upcomingBirthdays.map((m) => (
              <li key={m._id}>{m.name} - {new Date(m.birthday).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-600">No birthdays this month.</p>
        )}
      </div>

      {/* Members Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-md">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-100 uppercase font-semibold">
            <tr>
              <th className="py-3 px-4 text-left">Name</th>
              <th className="py-3 px-4 text-left">Group</th>
              <th className="py-3 px-4 text-left">Church</th>
              <th className="py-3 px-4 text-left">Phone</th>
              <th className="py-3 px-4 text-left">KingsChat ID</th>
              <th className="py-3 px-4 text-left">Birthday</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentMembers.length ? currentMembers.map((m) => (
              <tr key={m._id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4">{m.name}</td>
                <td className="py-3 px-4">{m.group?.group_name || "-"}</td>
                <td className="py-3 px-4">{m.church?.name || "-"}</td>
                <td className="py-3 px-4">{m.phone || "-"}</td>
                <td className="py-3 px-4">{m.kingschatId || "-"}</td>
                <td className="py-3 px-4">{m.birthday ? new Date(m.birthday).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-"}</td>
                <td className="py-3 px-4 text-center">
                  <button onClick={() => { setEditId(m._id); setFormData({ name: m.name, phone: m.phone || "", birthday: m.birthday ? m.birthday.split("T")[0] : "", kingschatId: m.kingschatId || "", group: m.group?._id || "", church: m.church?._id || "" }); setShowModal(true); }} className="text-blue-500 hover:text-blue-700 mr-2">
                    <Edit3 size={18} />
                  </button>
                  <button onClick={() => handleDelete(m._id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="7" className="py-4 text-center text-gray-500">No members found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} onClick={() => changePage(i + 1)}
              className={`px-3 py-1 rounded-lg ${currentPage === i+1 ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg">
            <h2 className="text-lg font-semibold mb-4">{editId ? "Edit Member" : "Add Member"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Full Name *" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="w-full p-3 border rounded-lg focus:ring focus:ring-blue-200"/>
              <select value={formData.group} onChange={(e) => setFormData({ ...formData, group: e.target.value, church: "" })} required className="w-full p-3 border rounded-lg">
                <option value="">Select Group</option>
                {groups.map((g) => (<option key={g._id} value={g._id}>{g.group_name}</option>))}
              </select>
              <select value={formData.church} onChange={(e) => setFormData({ ...formData, church: e.target.value })} required className="w-full p-3 border rounded-lg" disabled={!formData.group}>
                <option value="">Select Church</option>
                {filteredChurches.map((ch) => (<option key={ch._id} value={ch._id}>{ch.name}</option>))}
              </select>
              <input type="text" placeholder="Phone Number" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full p-3 border rounded-lg"/>
              <input type="date" value={formData.birthday} onChange={(e) => setFormData({ ...formData, birthday: e.target.value })} className="w-full p-3 border rounded-lg"/>
              <input type="text" placeholder="KingsChat ID" value={formData.kingschatId} onChange={(e) => setFormData({ ...formData, kingschatId: e.target.value })} className="w-full p-3 border rounded-lg"/>
              <div className="flex justify-end gap-3 mt-4">
                <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{editId ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;
