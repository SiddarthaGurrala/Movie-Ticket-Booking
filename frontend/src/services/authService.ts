import axiosInstance from "../api/axiosInstance";
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "../types/auth";

export const authService = {
  login: async (data: LoginRequest) => {
    const response = await axiosInstance.post<AuthResponse>(
      "/auth/login",
      data
    );

    return response.data;
  },

  register: async (data: RegisterRequest) => {
    const response = await axiosInstance.post(
      "/auth/register",
      data
    );

    return response.data;
  },
};