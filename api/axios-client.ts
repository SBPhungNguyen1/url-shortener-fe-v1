import axios, { AxiosError } from "axios";
import { ApiError } from "@/lib/errors";

const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
});

// Keep backend messages in sync with the UI locale (cookie-based, no URL routing).
function getAcceptLanguage() {
  if (typeof document === "undefined") return "en";

  const match = document.cookie.match(/(?:^|;\s*)locale=([^;]+)/);

  return match?.[1] === "vi" ? "vi" : "en";
}

// REQUEST INTERCEPTOR
axiosClient.interceptors.request.use(
  (config) => {
    config.headers["Accept-Language"] = getAcceptLanguage();

    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR
axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (!error.response) {
      return Promise.reject(error);
    }

    if (error.response) {
      const rawData = error.response.data;

      let message = "Error occurred";

      if (typeof rawData === "string") {
        message = rawData;
      } else if (typeof rawData === "object" && rawData !== null) {
        const data = rawData as {
          message?: string | string[];
          error?: string;
        };

        if (Array.isArray(data.message)) {
          message = data.message.join(", ");
        } else if (data.message) {
          message = data.message;
        } else if (data.error) {
          message = data.error;
        }
      }

      if (
        message.toLowerCase().includes("unauthorized") &&
        error.response.status !== 401
      ) {
        if (typeof window !== "undefined") {
          window.location.href = "/403";
        }

        return Promise.reject(error);
      }

      return Promise.reject(new ApiError(message, error.response.status));
    }

    if (error.request) {
      return Promise.reject(new ApiError("No response from server", 503));
    }

    return Promise.reject(new ApiError(error.message || "Unknown error", 500));
  }
);

export default axiosClient;
