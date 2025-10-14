import api from "./api";

const getGroups = async () => {
  const { data } = await api.get("/groups");
  return data;
};

const createGroup = async (group_name) => {
  const { data } = await api.post("/groups", { group_name });
  return data;
};

const updateGroup = async (id, group_name) => {
  const { data } = await api.put(`/groups/${id}`, { group_name });
  return data;
};

const deleteGroup = async (id) => {
  await api.delete(`/groups/${id}`);
};

export default { getGroups, createGroup, updateGroup, deleteGroup };
