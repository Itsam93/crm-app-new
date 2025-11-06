// src/pages/admin/Givings.jsx
import React, { useEffect, useMemo, useState } from "react";
import { givingService } from "../../services/givingService";
import api from "../../services/api";
import * as XLSX from "xlsx";
import {
  PlusSquare,
  Edit3,
  Trash2,
  UploadCloud,
  DownloadCloud,
  FileText,
} from "lucide-react";

const ARMS = ["Rhapsody", "Healing School", "Ministry Programs"];

export default function Givings() {
  const [givings, setGivings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [groups, setGroups] = useState([]);
  const [churches, setChurches] = useState([]);
  const [members, setMembers] = useState([]);

  // filters
  const [filterArm, setFilterArm] = useState("");
  const [filterGroup, setFilterGroup] = useState("");
  const [filterChurch, setFilterChurch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [q, setQ] = useState("");

  // pagination
  const [page, setPage] = useState(1);
  const perPage = 30;

  // modals/forms
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    memberId: "",
    amount: "",
    arm: ARMS[0],
    date: "",
  });

  const [showUpload, setShowUpload] = useState(false);
  const [uploadPreview, setUploadPreview] = useState([]); // preview rows
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // report
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    fetchLookups();
    fetchGivings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // refetch givings when filters change (debounce if needed)
    fetchGivings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterArm, filterGroup, filterChurch, fromDate, toDate, q]);

  const fetchLookups = async () => {
    try {
      const [grRes, chRes, mRes] = await Promise.all([
        api.get("/groups"),
        api.get("/churches"),
        api.get("/members"),
      ]);
      // groups/churches/members endpoints are expected to return arrays (adjust if your API wraps in {data:...})
      setGroups(Array.isArray(grRes.data) ? grRes.data : grRes.data.data || grRes.data);
      setChurches(Array.isArray(chRes.data) ? chRes.data : chRes.data.data || chRes.data);
      setMembers(Array.isArray(mRes.data) ? mRes.data : mRes.data.data || mRes.data);
    } catch (err) {
      console.error("Lookup fetch error", err);
    }
  };

  const fetchGivings = async (pageToFetch = 1) => {
  setLoading(true);
  try {
    const params = { page: pageToFetch, limit: perPage };
    if (filterArm) params.arm = filterArm;
    if (filterGroup) params.groupId = filterGroup;
    if (filterChurch) params.churchId = filterChurch;
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    if (debouncedQ) params.q = debouncedQ;

    const res = await GivingService.list(params); // returns {data, meta}
    const payload = res.data ? res.data : res; // adapt to service
    setGivings(payload.data || payload);
    setMeta(payload.meta || { total: payload.length, page: 1, limit: perPage, totalPages: 1 });
    setPage(payload.meta?.page || pageToFetch);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  // client-side paginated slice
  const paged = useMemo(() => {
    const safe = Array.isArray(givings) ? givings : [];
    const start = (page - 1) * perPage;
    return safe.slice(start, start + perPage);
  }, [givings, page]);

  const totalPages = Math.ceil((givings?.length || 0) / perPage);

  /* ===========================
     Add / Edit functions
     =========================== */
  const openAdd = () => {
    setEditing(null);
    setForm({ memberId: "", amount: "", arm: ARMS[0], date: "" });
    setShowForm(true);
  };

  const openEdit = (g) => {
    setEditing(g);
    setForm({
      memberId: g.member?._id || g.member,
      amount: g.amount,
      arm: g.arm,
      date: g.date ? new Date(g.date).toISOString().slice(0, 10) : "",
    });
    setShowForm(true);
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        memberId: form.memberId,
        amount: Number(form.amount),
        arm: form.arm,
        date: form.date || new Date().toISOString(),
      };
      if (editing) {
        await GivingService.update(editing._id, payload);
      } else {
        await GivingService.create(payload);
      }
      setShowForm(false);
      fetchGivings();
    } catch (err) {
      console.error("Save error", err);
      alert("Error saving giving");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this giving? (soft delete)")) return;
    try {
      await givingService.remove(id);
      fetchGivings();
    } catch (err) {
      console.error("Delete error", err);
      alert("Error deleting giving");
    }
  };

  /* ===========================
     Bulk upload preview & upload
     =========================== */
  const handleFileChosen = (file) => {
    setUploadFile(file);
    // preview rows using SheetJS
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
        setUploadPreview(rows.slice(0, 200)); // preview first 200 rows
      } catch (err) {
        console.error("Preview parse error", err);
        setUploadPreview([]);
        alert("Failed to parse file for preview");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const doUpload = async () => {
    if (!uploadFile) return alert("Choose a file first");
    setUploading(true);
    try {
      const res = await givingService.upload(uploadFile);
      alert(res.message || "Upload finished");
      setShowUpload(false);
      setUploadFile(null);
      setUploadPreview([]);
      fetchGivings();
    } catch (err) {
      console.error("Upload error", err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  /* ===========================
     Reports & exports
     =========================== */
  const fetchReport = async (type) => {
    try {
      setReportLoading(true);
      const data = await givingService.report(type, {
        arm: filterArm,
        from: fromDate,
        to: toDate,
      });
      // data expected as array
      const rows = Array.isArray(data) ? data : data.data || data;
      // export to xlsx
      exportToXlsx(rows, `report_${type}_${Date.now()}.xlsx`);
    } catch (err) {
      console.error("Report error", err);
      alert("Failed to fetch report");
    } finally {
      setReportLoading(false);
    }
  };

  const exportToXlsx = (rows, filename = "export.xlsx") => {
    try {
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Report");
      XLSX.writeFile(wb, filename);
    } catch (err) {
      console.error("Export error", err);
      alert("Failed to export");
    }
  };

  const exportView = () => {
    const rows = (Array.isArray(givings) ? givings : []).map((g) => ({
      date: g.date ? new Date(g.date).toLocaleDateString() : "",
      member: g.member?.name || (typeof g.member === "string" ? g.member : ""),
      church: g.member?.church?.name || g.church?.name || "",
      group: g.member?.group?.name || g.group?.name || "",
      arm: g.arm,
      amount: g.amount,
    }));
    exportToXlsx(rows, `givings_view_${Date.now()}.xlsx`);
  };

  /* ===========================
     Helper render functions
     =========================== */
  const getMemberName = (m) => (m?.name ? m.name : m);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Partnership Givings</h1>

        <div className="flex gap-2">
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <PlusSquare size={16} /> Add Giving
          </button>

          <button
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <UploadCloud size={16} /> Bulk Upload
          </button>

          <button
            onClick={() => exportView()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <DownloadCloud size={16} /> Export View
          </button>

          <div className="relative inline-flex items-center bg-white p-2 rounded-lg shadow-sm">
            <button
              onClick={() => fetchReport("group")}
              className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded"
            >
              <FileText size={14} className="inline mr-1" />
              Top Groups
            </button>
            <button
              onClick={() => fetchReport("church")}
              className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded"
            >
              Top Churches
            </button>
            <button
              onClick={() => fetchReport("member")}
              className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded"
            >
              Top Individuals
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-4">
        <select
          className="p-2 border rounded"
          value={filterArm}
          onChange={(e) => setFilterArm(e.target.value)}
        >
          <option value="">All Arms</option>
          {ARMS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          className="p-2 border rounded"
          value={filterGroup}
          onChange={(e) => setFilterGroup(e.target.value)}
        >
          <option value="">All Groups</option>
          {groups.map((g) => (
            <option key={g._id} value={g._id}>
              {g.name}
            </option>
          ))}
        </select>

        <select
          className="p-2 border rounded"
          value={filterChurch}
          onChange={(e) => setFilterChurch(e.target.value)}
        >
          <option value="">All Churches</option>
          {churches
            .filter((c) => (filterGroup ? String(c.group) === String(filterGroup) || c.group?._id === filterGroup : true))
            .map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
        </select>

        <input
          type="date"
          className="p-2 border rounded"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          type="date"
          className="p-2 border rounded"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />
        <input
          type="search"
          placeholder="Search member"
          className="p-2 border rounded"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Member</th>
              <th className="px-4 py-3 text-left">Group</th>
              <th className="px-4 py-3 text-left">Church</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Arm</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="p-6 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-6 text-center text-gray-500">
                  No givings found
                </td>
              </tr>
            ) : (
              paged.map((g) => (
                <tr key={g._id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {g.date ? new Date(g.date).toLocaleDateString() : "-"}
                  </td>
                  <td className="px-4 py-3">{getMemberName(g.member)}</td>
                  <td className="px-4 py-3">{g.member?.group?.name || "-"}</td>
                  <td className="px-4 py-3">{g.member?.church?.name || "-"}</td>
                  <td className="px-4 py-3 text-right">
                    ₦{Number(g.amount).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">{g.arm}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(g)}
                        className="p-2 rounded hover:bg-gray-100"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(g._id)}
                        className="p-2 rounded hover:bg-gray-100 text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div>
            Page {page} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg">
            <h2 className="text-lg font-semibold mb-4">
              {editing ? "Edit Giving" : "Add Giving"}
            </h2>

            <form onSubmit={submitForm} className="space-y-3">
              <div>
                <label className="text-sm text-gray-600">Member</label>
                <select
                  required
                  value={form.memberId}
                  onChange={(e) => setForm({ ...form, memberId: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Select member</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} — {m.church?.name || m.group?.name || ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600">Amount</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full p-2 border rounded"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Partnership Arm</label>
                <select
                  value={form.arm}
                  onChange={(e) => setForm({ ...form, arm: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  {ARMS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full p-2 border rounded"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-200 rounded"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
                  {editing ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-3xl shadow-lg overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Bulk Upload Givings</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowUpload(false);
                    setUploadFile(null);
                    setUploadPreview([]);
                  }}
                  className="px-3 py-2 bg-gray-100 rounded"
                >
                  Close
                </button>
                <button
                  onClick={() => doUpload()}
                  disabled={uploading || !uploadFile}
                  className="px-3 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </div>

            <div className="mb-4">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => handleFileChosen(e.target.files?.[0])}
              />
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">
                Preview (first 200 rows). Ensure columns: <strong>name, amount, arm, group, church, date</strong>
              </div>

              <div className="max-h-96 overflow-auto border rounded">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      {uploadPreview[0] &&
                        Object.keys(uploadPreview[0]).map((k) => (
                          <th key={k} className="p-2 text-left border-b">
                            {k}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {uploadPreview.map((row, idx) => (
                      <tr key={idx} className="border-b">
                        {Object.values(row).map((v, i) => (
                          <td key={i} className="p-2">
                            {String(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {uploadPreview.length === 0 && (
                      <tr>
                        <td className="p-4 text-gray-500">No preview yet</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              Note: Upload will attempt to match existing members by full name. New names will be created as members.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
