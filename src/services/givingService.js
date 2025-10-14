import api from "./api";

const getGivings = async () => {
  const { data } = await api.get("/givings");
  return data;
};

const createGiving = async (giving) => {
  const { data } = await api.post("/givings", giving);
  return data;
};

const updateGiving = async (id, giving) => {
  const { data } = await api.put(`/givings/${id}`, giving);
  return data;
};

const deleteGiving = async (id) => {
  await api.delete(`/givings/${id}`);
};

export default { getGivings, createGiving, updateGiving, deleteGiving };
