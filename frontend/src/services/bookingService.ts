import axiosInstance from "../api/axiosInstance";
import type {
  Booking,
  BookingApiResponse,
  BookingRequest,
} from "../types/booking";
import type { Movie } from "../types/movie";
import type { Show } from "../types/show";
import type { Theatre } from "../types/theatre";

function toBooking(
  response: BookingApiResponse,
  context?: { movie: Movie; theatre: Theatre; show: Show },
): Booking {
  if (
    !Number.isInteger(response.id) ||
    !Array.isArray(response.seatNumbers) ||
    !Number.isFinite(Number(response.totalAmount))
  ) {
    throw new Error("The booking endpoint returned an invalid response.");
  }
  return {
    ...response,
    totalAmount: Number(response.totalAmount),
    context,
  };
}

export const bookingService = {
  async create(
    request: BookingRequest,
    context: { movie: Movie; theatre: Theatre; show: Show },
  ): Promise<Booking> {
    if (!request.seatIds.length) {
      throw new Error("Select at least one seat before booking.");
    }
    const response = await axiosInstance.post<BookingApiResponse>(
      "/bookings",
      request,
    );
    const booking = toBooking(response.data, context);
    if (booking.status !== "CONFIRMED") {
      throw new Error("The booking service did not confirm this booking.");
    }
    return booking;
  },

  async listMine(): Promise<Booking[]> {
    const response = await axiosInstance.get<BookingApiResponse[]>("/bookings/my");
    if (!Array.isArray(response.data)) {
      throw new Error("The bookings endpoint returned an invalid response.");
    }
    return response.data.map((booking) => toBooking(booking));
  },

  async listAll(): Promise<Booking[]> {
    const response = await axiosInstance.get<BookingApiResponse[]>("/admin/bookings");
    if (!Array.isArray(response.data)) {
      throw new Error("The bookings endpoint returned an invalid response.");
    }
    return response.data.map((booking) => toBooking(booking));
  },

  async cancel(id: number): Promise<Booking> {
    const response = await axiosInstance.patch<BookingApiResponse>(
      `/bookings/${id}/cancel`,
    );
    return toBooking(response.data);
  },
};
