// pages/churchManager/Dashboard.jsx
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function ChurchDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    members: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChurchData = async () => {
      try {
        const res = await api.get("/churchManager/reports"); // Backend endpoint returns only their church data
        setStats(res.data);
      } catch (err) {
        console.error("Error fetching church reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChurchData();
  }, []);

  if (loading) return <p className="text-center mt-10">Loading reports...</p>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Church Manager Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="text-lg font-semibold">Total Givings</h2>
          <p className="text-2xl font-bold">₦{stats.total.toLocaleString()}</p>
        </div>

        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="text-lg font-semibold">Members</h2>
          <ul className="mt-2 space-y-1">
            {stats.members.map((member) => (
              <li key={member.id} className="flex justify-between">
                <span>{member.name}</span>
                <span>₦{member.totalGivings.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
