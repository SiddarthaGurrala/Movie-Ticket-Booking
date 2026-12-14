export interface Show {
  id: number | string;
  movieId: number;
  theatreId: number;
  date: string;
  time: string;
  price: number;
  bookedSeats?: string[];
}

export type ShowInput = Omit<Show, "id" | "bookedSeats">;