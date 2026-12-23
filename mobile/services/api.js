
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = "http://192.168.1.10:3000/api";

export const apiRequest = async (
  endpoint,
  options = {},
  requiresAuth = false
) => {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (requiresAuth) {
    const token = await SecureStore.getItemAsync("authToken");

    if (!token) {
      throw new Error("Please login first");
    }

    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};
