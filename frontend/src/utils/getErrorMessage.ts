import axios from "axios";

interface ApiErrorBody {
  message?: string;
  error?: string;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    return error.response?.data?.message
      ?? error.response?.data?.error
      ?? error.message
      ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
