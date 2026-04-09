import { api, setToken } from "../lib/api";

const USER_KEY = "bt_user";

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function storeAuth({ token, user }) {
  setToken(token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  setToken(null);
  localStorage.removeItem(USER_KEY);
}

export async function fetchMe() {
  const data = await api("/api/auth/me");
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

