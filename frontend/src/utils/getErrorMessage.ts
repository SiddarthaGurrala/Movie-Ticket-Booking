import axios from "axios";

interface ApiErrorBody {
  message?: string;
  error?: string;
  validationErrors?: Record<string, string>;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const validationErrors = error.response?.data?.validationErrors;
    if (validationErrors && Object.keys(validationErrors).length > 0) {
      return Object.values(validationErrors).join(" ");
    }
    return error.response?.data?.message
      ?? error.response?.data?.error
      ?? error.message
      ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
