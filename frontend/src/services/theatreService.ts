import axiosInstance from "../api/axiosInstance";
import type { Theatre, TheatreInput } from "../types/theatre";

export const theatreService = {
  async list(): Promise<Theatre[]> {
    const response = await axiosInstance.get<Theatre[]>("/theatres");
    if (!Array.isArray(response.data)) {
      throw new Error("The theatres endpoint returned an invalid response.");
    }
    return response.data;
  },

  async getById(id: number): Promise<Theatre> {
    const response = await axiosInstance.get<Theatre>(`/theatres/${id}`);
    return response.data;
  },

  async create(input: TheatreInput): Promise<Theatre> {
    const response = await axiosInstance.post<Theatre>("/theatres", input);
    return response.data;
  },

  async update(id: number, input: TheatreInput): Promise<Theatre> {
    const response = await axiosInstance.put<Theatre>(`/theatres/${id}`, input);
    return response.data;
  },
};
