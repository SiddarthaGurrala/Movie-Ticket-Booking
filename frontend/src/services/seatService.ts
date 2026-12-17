import axiosInstance from "../api/axiosInstance";
import type { PhysicalSeat, ShowSeat } from "../types/booking";

export interface SeatInput {
  seatNumber: string;
  screenId: number;
}

export const seatService = {
  async listForShow(showId: number): Promise<ShowSeat[]> {
    const response = await axiosInstance.get<ShowSeat[]>(`/shows/${showId}/seats`);
    if (!Array.isArray(response.data)) {
      throw new Error("The seat availability endpoint returned an invalid response.");
    }
    return response.data;
  },

  async listForScreen(screenId: number): Promise<PhysicalSeat[]> {
    const response = await axiosInstance.get<PhysicalSeat[]>(
      `/seats/screen/${screenId}`,
    );
    if (!Array.isArray(response.data)) {
      throw new Error("The screen seats endpoint returned an invalid response.");
    }
    return response.data;
  },

  async create(input: SeatInput): Promise<PhysicalSeat> {
    const response = await axiosInstance.post<PhysicalSeat>("/seats", input);
    return response.data;
  },
};
