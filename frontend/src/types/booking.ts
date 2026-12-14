import type { Movie } from "./movie";
import type { Show } from "./show";
import type { Theatre } from "./theatre";

export type BookingStatus = "CONFIRMED" | "CANCELLED" | "COMPLETED";

export interface BookingRequest {
  showId: number | string;
  seats: string[];
}

export interface Booking {
  id: string;
  bookingId: string;
  movie: Movie;
  theatre: Theatre;
  show: Show;
  seats: string[];
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
  isDemo: boolean;
}

export interface BookingApiResponse {
  id: number | string;
  bookingId?: string;
  movie?: Movie;
  theatre?: Theatre;
  show?: Show;
  seats: string[];
  totalAmount: number;
  status: BookingStatus;
  createdAt?: string;
}