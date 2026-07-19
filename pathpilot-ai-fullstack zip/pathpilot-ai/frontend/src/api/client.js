/**
 * Central Axios instance. Every request automatically carries the JWT
 * (if present) so individual pages never have to think about auth headers.
 */
import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("pathpilot_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralize how we read error messages, since FastAPI's `detail` field
// can be a string or a structured object (e.g. our 402 payment payload).
export function extractErrorMessage(error) {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (detail?.detail) return detail.detail; // nested payment-required shape
  if (Array.isArray(detail)) {
    // FastAPI validation errors
    return detail.map((d) => d.msg).join(" ");
  }
  return "Something went wrong. Please try again.";
}

export default apiClient;
