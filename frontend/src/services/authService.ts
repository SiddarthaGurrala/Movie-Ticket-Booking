import axiosInstance from "../api/axiosInstance";
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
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
    const response = await axiosInstance.post<User>(
      "/auth/register",
      data
    );

    return response.data;
  },

  getCurrentUser: async () => {
    const response = await axiosInstance.get<User>("/users/me");
    return response.data;
  },
};