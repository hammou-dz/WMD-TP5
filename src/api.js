import { Platform } from "react-native";

// Address of the TP3/TP4 backend.
// - Android emulator: 10.0.2.2 is the PC where the backend runs
// - Web (expo start --web): localhost
// - Real phone: put your PC's IP in .env -> EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === "android" ? "http://10.0.2.2:3000/api" : "http://localhost:3000/api");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // HTTP status (0 = server not reachable)
  }
}

// Sends a request to the API and returns the JSON answer.
// API errors { error: { message } } become an ApiError with that message.
export async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server (" + API_URL + "). Is the backend running?", 0);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.error?.message || `Request failed (${res.status})`, res.status);
  }
  return data;
}

export const api = {
  getProducts: () => request("/products"),
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (product, token) => request("/products", { method: "POST", body: product, token }),
  updateProduct: (id, product, token) => request(`/products/${id}`, { method: "PUT", body: product, token }),
  deleteProduct: (id, token) => request(`/products/${id}`, { method: "DELETE", token }),
  register: (user) => request("/auth/register", { method: "POST", body: user }),
  login: (credentials) => request("/auth/login", { method: "POST", body: credentials }),
};
