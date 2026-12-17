import type { Movie } from "./movie";
import type { Show } from "./show";
import type { Theatre } from "./theatre";

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface BookingRequest {
  showId: number;
  seatIds: number[];
}

export interface Booking {
  id: number;
  userId: number;
  showId: number;
  movieTitle: string;
  theatreName: string;
  screenName: string;
  showTime: string;
  seatNumbers: string[];
  totalAmount: number;
  status: BookingStatus;
  bookingTime: string;
  context?: {
    movie: Movie;
    theatre: Theatre;
    show: Show;
  };
}

export interface BookingApiResponse {
  id: number;
  userId: number;
  showId: number;
  movieTitle: string;
  theatreName: string;
  screenName: string;
  showTime: string;
  seatNumbers: string[];
  totalAmount: number;
  status: BookingStatus;
  bookingTime: string;
}

export interface ShowSeat {
  id: number;
  seatId: number;
  seatNumber: string;
  showId: number;
  status: "AVAILABLE" | "BOOKED";
}

export interface Screen {
  id: number;
  name: string;
  theatreId: number;
  theatreName: string;
}

export interface PhysicalSeat {
  seatId: number;
  seatNumber: string;
}