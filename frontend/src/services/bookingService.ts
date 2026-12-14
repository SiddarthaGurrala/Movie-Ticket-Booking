import axiosInstance from "../api/axiosInstance";
import { isDemoMode } from "../config/appConfig";
import {
  getDemoReservedSeats,
  getInitialDemoBookedSeats,
  releaseDemoSeats,
  reserveDemoSeats,
} from "../data/demoShows";
import type {
  Booking,
  BookingApiResponse,
  BookingRequest,
} from "../types/booking";
import type { Movie } from "../types/movie";
import type { Show } from "../types/show";
import type { Theatre } from "../types/theatre";
import { readDemoCollection, writeDemoCollection } from "./demoStore";

const DEMO_BOOKINGS_KEY = "cinebook.demo.bookings";

function getDemoBookings(): Booking[] {
  return readDemoCollection(DEMO_BOOKINGS_KEY, []);
}

function toBooking(
  response: BookingApiResponse,
  context: { movie: Movie; theatre: Theatre; show: Show },
): Booking {
  if (
    response.id === undefined ||
    response.id === null ||
    !String(response.id).trim() ||
    !Array.isArray(response.seats)
  ) {
    throw new Error("The booking endpoint returned an incomplete confirmation.");
  }
  if (response.status !== "CONFIRMED") {
    throw new Error("The booking service did not confirm this booking.");
  }
  return {
    id: String(response.id),
    bookingId: response.bookingId ?? String(response.id),
    movie: response.movie ?? context.movie,
    theatre: response.theatre ?? context.theatre,
    show: response.show ?? context.show,
    seats: response.seats,
    totalAmount: response.totalAmount,
    status: response.status,
    createdAt: response.createdAt ?? new Date().toISOString(),
    isDemo: false,
  };
}

export const bookingService = {
  async create(
    request: BookingRequest,
    context: { movie: Movie; theatre: Theatre; show: Show },
  ): Promise<Booking> {
    if (request.seats.length === 0) {
      throw new Error("Select at least one seat before booking.");
    }
    if (
      request.seats.some((seat) => !/^[A-H](?:[1-9]|1[0-2])$/.test(seat)) ||
      new Set(request.seats).size !== request.seats.length
    ) {
      throw new Error("The selected seats are invalid.");
    }

    if (isDemoMode) {
      const showId = String(context.show.id);
      const occupied = new Set([
        ...(context.show.bookedSeats ?? []),
        ...getInitialDemoBookedSeats(showId),
        ...getDemoReservedSeats(showId),
      ]);
      if (request.seats.some((seat) => occupied.has(seat))) {
        throw new Error("One or more selected seats have just been booked. Please choose different seats.");
      }
      reserveDemoSeats(showId, request.seats);
      const bookingId = `DEMO-${Date.now().toString(36).toUpperCase()}`;
      const booking: Booking = {
        id: bookingId,
        bookingId,
        ...context,
        seats: [...request.seats],
        totalAmount: context.show.price * request.seats.length,
        status: "CONFIRMED",
        createdAt: new Date().toISOString(),
        isDemo: true,
      };
      writeDemoCollection(DEMO_BOOKINGS_KEY, [booking, ...getDemoBookings()]);
      return booking;
    }

    const response = await axiosInstance.post<BookingApiResponse>("/bookings", request);
    const booking = toBooking(response.data, context);
    if (!Number.isFinite(booking.totalAmount) || booking.totalAmount < 0) {
      throw new Error("The booking endpoint returned an invalid total amount.");
    }
    return booking;
  },

  async listMine(): Promise<Booking[]> {
    if (isDemoMode) {
      return getDemoBookings();
    }
    const response = await axiosInstance.get<Booking[]>("/bookings/my");
    if (!Array.isArray(response.data)) {
      throw new Error("The bookings endpoint returned an invalid response.");
    }
    return response.data;
  },

  async listAll(): Promise<Booking[]> {
    if (isDemoMode) {
      return getDemoBookings();
    }
    const response = await axiosInstance.get<Booking[]>("/bookings");
    if (!Array.isArray(response.data)) {
      throw new Error("The bookings endpoint returned an invalid response.");
    }
    return response.data;
  },

  async cancel(id: string): Promise<void> {
    if (!isDemoMode) {
      throw new Error("Booking cancellation is not enabled until the API contract supports it.");
    }
    const bookings = getDemoBookings();
    const exists = bookings.some((booking) => booking.id === id);
    if (!exists) {
      throw new Error("Booking not found.");
    }
    const booking = bookings.find((item) => item.id === id);
    if (!booking) {
      throw new Error("Booking not found.");
    }
    releaseDemoSeats(String(booking.show.id), booking.seats);
    writeDemoCollection(
      DEMO_BOOKINGS_KEY,
      bookings.map((item) =>
        item.id === id ? { ...item, status: "CANCELLED" } : item,
      ),
    );
  },
};