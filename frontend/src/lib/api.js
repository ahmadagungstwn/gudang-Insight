import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3005";

const client = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

function formatApiError(error) {
  if (!axios.isAxiosError(error)) {
    return new Error("Permintaan ke server gagal diproses.");
  }

  const payload = error.response?.data;
  const message =
    payload?.error?.message ||
    payload?.message ||
    (error.request
      ? "Server tidak merespons. Periksa koneksi atau backend."
      : "Permintaan ke server gagal diproses.");

  return new Error(message);
}

client.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(formatApiError(error)),
);

export async function apiFetch(path, options = {}) {
  const response = await client.request({
    url: path,
    ...options,
  });

  return response.data;
}

export const api = {
  client,
  baseUrl: API_URL,
  get(path, config) {
    return apiFetch(path, { method: "GET", ...config });
  },
  post(path, body, config) {
    return apiFetch(path, {
      method: "POST",
      data: body,
      ...config,
    });
  },
};
