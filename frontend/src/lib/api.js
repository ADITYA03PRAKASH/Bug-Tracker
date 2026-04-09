import { localApi } from "./localApi";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const DATA_MODE = import.meta.env.VITE_DATA_MODE || "api"; // "api" | "local"

function getToken() {
  return localStorage.getItem("bt_token");
}

export function setToken(token) {
  if (!token) localStorage.removeItem("bt_token");
  else localStorage.setItem("bt_token", token);
}

export async function api(path, { method = "GET", body, token, signal } = {}) {
  const auth = token ?? getToken();
  if (DATA_MODE === "local") {
    return await localApi(path, {
      method,
      body,
      headers: {
        ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
      },
    });
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data?.message || "Request failed";
    const err = new Error(msg);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }

  return data;
}

