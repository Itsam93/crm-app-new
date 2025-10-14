import api from "./api";

const getPartnerships = async () => {
  const { data } = await api.get("/partnerships");
  return data;
};

const createPartnership = async (partnership_name) => {
  const { data } = await api.post("/partnerships", { partnership_name });
  return data;
};

const updatePartnership = async (id, partnership_name) => {
  const { data } = await api.put(`/partnerships/${id}`, { partnership_name });
  return data;
};

const deletePartnership = async (id) => {
  await api.delete(`/partnerships/${id}`);
};

export default {
  getPartnerships,
  createPartnership,
  updatePartnership,
  deletePartnership,
};
