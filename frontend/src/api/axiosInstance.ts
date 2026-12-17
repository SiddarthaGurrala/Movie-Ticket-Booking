import axios from "axios";
import { apiBaseUrl } from "../config/appConfig";

const axiosInstance = axios.create({
  baseURL: apiBaseUrl,
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const isPublicAuthRequest = ["/auth/login", "/auth/register"].includes(
    config.url ?? "",
  );

  if (token && !isPublicAuthRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !["/auth/login", "/auth/register"].includes(error.config?.url ?? "")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("cinebook:auth-expired"));
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;