import axiosInstance from "../api/axiosInstance";
import { isDemoMode } from "../config/appConfig";
import { mockTheatres } from "../data/mockTheatres";
import type { Theatre, TheatreInput } from "../types/theatre";
import { nextDemoId, readDemoCollection, writeDemoCollection } from "./demoStore";

const DEMO_THEATRES_KEY = "cinebook.demo.theatres";

function getDemoTheatres(): Theatre[] {
  return readDemoCollection(DEMO_THEATRES_KEY, mockTheatres);
}

export const theatreService = {
  async list(): Promise<Theatre[]> {
    if (isDemoMode) {
      return getDemoTheatres();
    }
    const response = await axiosInstance.get<Theatre[]>("/theatres");
    if (!Array.isArray(response.data)) {
      throw new Error("The theatres endpoint returned an invalid response.");
    }
    return response.data;
  },

  async getById(id: number): Promise<Theatre> {
    if (isDemoMode) {
      const theatre = getDemoTheatres().find((item) => item.id === id);
      if (!theatre) {
        throw new Error("Theatre not found.");
      }
      return theatre;
    }
    const response = await axiosInstance.get<Theatre>(`/theatres/${id}`);
    return response.data;
  },

  async create(input: TheatreInput): Promise<Theatre> {
    if (isDemoMode) {
      const theatres = getDemoTheatres();
      const theatre = { ...input, id: nextDemoId(theatres) };
      writeDemoCollection(DEMO_THEATRES_KEY, [...theatres, theatre]);
      return theatre;
    }
    const response = await axiosInstance.post<Theatre>("/theatres", input);
    return response.data;
  },

  async update(id: number, input: TheatreInput): Promise<Theatre> {
    if (isDemoMode) {
      const theatres = getDemoTheatres();
      if (!theatres.some((item) => item.id === id)) {
        throw new Error("Theatre not found.");
      }
      const updated = theatres.map((item) => item.id === id ? { ...input, id } : item);
      writeDemoCollection(DEMO_THEATRES_KEY, updated);
      return updated.find((item) => item.id === id)!;
    }
    const response = await axiosInstance.put<Theatre>(`/theatres/${id}`, input);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    if (isDemoMode) {
      const theatres = getDemoTheatres();
      if (!theatres.some((item) => item.id === id)) {
        throw new Error("Theatre not found.");
      }
      writeDemoCollection(DEMO_THEATRES_KEY, theatres.filter((item) => item.id !== id));
      return;
    }
    await axiosInstance.delete(`/theatres/${id}`);
  },
};