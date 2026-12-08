import axios from "axios";
import { demoAdapter } from "./demo";

/**
 * Base URL of the Spring Boot API, e.g. https://goevent-api.onrender.com
 * Set it with VITE_API_URL (see .env.example). When it is empty the app runs
 * in demo mode: a built-in mock backend that keeps its data in this browser.
 */
export const API_URL = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
export const DEMO_MODE = !API_URL;

const api = axios.create({
  baseURL: API_URL || "/",
  // free hosting tiers sleep when idle; the first request can take a while
  timeout: 90000,
});

if (DEMO_MODE) {
  api.defaults.adapter = demoAdapter;
}

export default api;

/** Turns any axios error into a message that can be shown to the user. */
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  const data = error.response && error.response.data;
  if (data && typeof data === "object" && data.message) return data.message;
  if (typeof data === "string" && data.length < 200) return data;
  if (error.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
  if (error.message === "Network Error") return "Cannot reach the server. Check your connection and try again.";
  return fallback;
}
