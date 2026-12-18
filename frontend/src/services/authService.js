import api from "./api";

// REGISTER API
export const registerUser = async (userData) => {
  const response = await api.post(
    "/auth/register",
    userData
  );

  return response.data;
};

// LOGIN API
export const loginUser = async (credentials) => {
  const response = await api.post(
    "/auth/login",
    credentials
  );

  return response.data;
};

// GET LOGGED-IN USER
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");

  return response.data;
};