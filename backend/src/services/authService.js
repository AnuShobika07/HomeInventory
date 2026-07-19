import api from "./api";

// Login User
export const loginUser = async (loginData) => {
  const response = await api.post("/auth/login", loginData);
  return response.data;
};

// Register User
export const registerUser = async (registerData) => {
  const response = await api.post("/auth/register", registerData);
  return response.data;
};