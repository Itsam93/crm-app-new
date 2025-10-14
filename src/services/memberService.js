import api from "./api";

const getMembers = async () => {
  const { data } = await api.get("/members");
  return data;
};

const createMember = async (member) => {
  const { data } = await api.post("/members", member);
  return data;
};

const updateMember = async (id, member) => {
  const { data } = await api.put(`/members/${id}`, member);
  return data;
};

const deleteMember = async (id) => {
  await api.delete(`/members/${id}`);
};

export default { getMembers, createMember, updateMember, deleteMember };
