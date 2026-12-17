import axiosInstance from "../api/axiosInstance";
import type { Screen } from "../types/booking";

export interface ScreenInput {
  name: string;
  theatreId: number;
}

export const screenService = {
  async list(): Promise<Screen[]> {
    const response = await axiosInstance.get<Screen[]>("/screens");
    if (!Array.isArray(response.data)) {
      throw new Error("The screens endpoint returned an invalid response.");
    }
    return response.data;
  },

  async listForTheatre(theatreId: number): Promise<Screen[]> {
    const response = await axiosInstance.get<Screen[]>(
      `/screens/theatre/${theatreId}`,
    );
    if (!Array.isArray(response.data)) {
      throw new Error("The screens endpoint returned an invalid response.");
    }
    return response.data;
  },

  async create(input: ScreenInput): Promise<Screen> {
    const response = await axiosInstance.post<Screen>("/screens", input);
    return response.data;
  },
};
