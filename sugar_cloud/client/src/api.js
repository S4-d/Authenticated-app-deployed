const BASE = "/api/treats";
const AUTH = "/api/auth";
const BOX = "/api/box";

export const getToken = () => localStorage.getItem("token");

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export const saveSession = (data) => {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

async function request(url, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || "Request failed");
    err.status = res.status;
    err.errors = data.errors || [data.message || "Request failed"];
    throw err;
  }
  return data;
}

export const register = (body) => request(`${AUTH}/register`, "POST", body);
export const login = (body) => request(`${AUTH}/login`, "POST", body);

export const getTreats = () => request(BASE);

export const getBox = () => request(BOX);
export const addToBox = (treatId, quantity = 1) => request(BOX, "POST", { treatId, quantity });
export const updateBoxItem = (id, quantity) => request(`${BOX}/${id}`, "PUT", { quantity });
export const removeBoxItem = (id) => request(`${BOX}/${id}`, "DELETE");
export const placeOrder = (body) => request("/api/orders", "POST", body);
export const getOrders = () => request("/api/orders");

