
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.13:8000/api"
).replace(/\/+$/, "");

export const decodeJwtPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "="
    );
    const decoded = globalThis.atob
      ? globalThis.atob(padded)
      : decodeURIComponent(
          Array.prototype.map
            .call(padded, (char) => {
              const code = char.charCodeAt(0).toString(16);
              return `%${code.padStart(2, "0")}`;
            })
            .join("")
        );

    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

export const getJwtExpiryStatus = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) {
    return { valid: false, expired: false, reason: "Missing exp claim" };
  }

  const expiresAtMs = payload.exp * 1000;
  const remainingMs = expiresAtMs - Date.now();

  return {
    valid: remainingMs > 0,
    expired: remainingMs <= 0,
    expiresAt: new Date(expiresAtMs),
    remainingMs,
  };
};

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

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error(
        `Server returned an invalid response (${response.status})`
      );
    }

    if (!response.ok) {
      const error = new Error(data.message || "Something went wrong");
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Network request failed. Check that the backend is running and reachable at ${API_BASE_URL}`
      );
    }
    throw error;
  }
};
