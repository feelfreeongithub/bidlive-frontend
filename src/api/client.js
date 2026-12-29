import axios from "axios";
import { API_URL } from "../config";

export const TOKEN_KEY = "bidlive_token";

const client = axios.create({
  baseURL: API_URL,
  timeout: 60000, // Render's free plan can take up to a minute to wake up
});

// Before every request: attach the token, if we have one
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// After every response: turn errors into one simple shape
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === "ECONNABORTED"
        ? "The server is taking too long to respond. Please try again."
        : "Could not reach the server. Check your connection.");

    // Our token is no longer valid (expired, user blocked or deleted): log out
    const hadToken = Boolean(error.config?.headers?.Authorization);
    if (
      (status === 401 || status === 403) &&
      hadToken &&
      isSessionError(message)
    ) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("auth:logout"));
    }

    const apiError = new Error(message);
    apiError.status = status;
    return Promise.reject(apiError);
  },
);

// Only these mean "your login is no longer valid".
// A 403 like "Only seller can do this" must NOT log the user out.
const isSessionError = (message) =>
  /invalid token|session has expired|no longer exists|been blocked|not logged in/i.test(
    message,
  );

export default client;
