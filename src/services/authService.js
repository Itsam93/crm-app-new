import api from "./api";

const login = async (username, password) => {
  const { data } = await api.post("/auth/login", { username, password });
  if (data.token) {
    localStorage.setItem("token", data.token);
  }
  return data;
};

const logout = () => {
  localStorage.removeItem("token");
};

const getProfile = async () => {
  const { data } = await api.get("/auth/profile");
  return data;
};

export default { login, logout, getProfile };
