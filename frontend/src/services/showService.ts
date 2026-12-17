import axiosInstance from "../api/axiosInstance";
import type { Show, ShowInput } from "../types/show";

export const showService = {
  async list(): Promise<Show[]> {
    const response = await axiosInstance.get<Show[]>("/shows");
    if (!Array.isArray(response.data)) {
      throw new Error("The shows endpoint returned an invalid response.");
    }
    return response.data;
  },

  async listForMovie(movieId: number, date: string): Promise<Show[]> {
    const response = await axiosInstance.get<Show[]>(`/shows/movie/${movieId}`);
    if (!Array.isArray(response.data)) {
      throw new Error("The shows endpoint returned an invalid response.");
    }
    return response.data.filter((show) => show.startTime.slice(0, 10) === date);
  },

  async getById(id: number): Promise<Show> {
    const response = await axiosInstance.get<Show>(`/shows/${id}`);
    return response.data;
  },

  async create(input: ShowInput): Promise<Show> {
    const response = await axiosInstance.post<Show>("/shows", input);
    return response.data;
  },
};
