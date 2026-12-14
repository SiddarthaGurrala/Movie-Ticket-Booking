export const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

export const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
