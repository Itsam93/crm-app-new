import api from "./api";

const getChurches = async () => {
  const { data } = await api.get("/churches");
  return data;
};

const createChurch = async (church_name, group_id) => {
  const { data } = await api.post("/churches", { church_name, group_id });
  return data;
};

const updateChurch = async (id, church_name, group_id) => {
  const { data } = await api.put(`/churches/${id}`, { church_name, group_id });
  return data;
};

const deleteChurch = async (id) => {
  await api.delete(`/churches/${id}`);
};

export default { getChurches, createChurch, updateChurch, deleteChurch };
