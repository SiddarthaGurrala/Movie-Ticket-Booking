import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Home, Printer, Ticket, TriangleAlert } from "lucide-react";
import type { Booking } from "../types/booking";
import { formatDateTimeDate, formatTime } from "../utils/dateTime";
import { getPosterImageUrl } from "../utils/getPosterImageUrl";

interface ConfirmationState {
  booking?: Booking;
}

export default function BookingConfirmationPage() {
  const location = useLocation();
  const { booking } = (location.state as ConfirmationState | null) ?? {};

  if (!booking) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-24 text-center">
        <TriangleAlert className="mx-auto text-amber-400" size={42} />
        <h1 className="mt-5 text-3xl font-bold">No booking confirmation found</h1>
        <p className="mt-3 text-secondary">
          We only show a ticket after a booking is confirmed. Your booking may not have completed, or this page was opened directly.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/my-bookings" className="rounded-lg bg-primary px-5 py-3 font-semibold">My Bookings</Link>
          <Link to="/" className="rounded-lg border border-gray-700 px-5 py-3 font-semibold">Back to Home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-6 sm:py-14">
      <div className="mb-7 text-center print:hidden">
        <CheckCircle2 className="mx-auto text-green-500" size={48} />
        <h1 className="mt-4 text-3xl font-bold">Booking confirmed</h1>
        <p className="mt-2 text-secondary">
          Your booking was confirmed by the booking service.
        </p>
      </div>

      <article className="overflow-hidden rounded-2xl border border-gray-700 bg-card shadow-2xl">
        <div className="grid sm:grid-cols-[200px_1fr]">
          <img
            src={getPosterImageUrl(booking.context?.movie.posterUrl) ?? ""}
            alt={`${booking.movieTitle} poster`}
            className="h-64 w-full object-cover sm:h-full sm:min-h-[420px]"
          />
          <div className="p-5 sm:p-8">
            <div className="flex items-center gap-2 text-primary"><Ticket size={21} /><span className="text-sm font-bold uppercase tracking-widest">CineBook digital ticket</span></div>
            <h2 className="mt-5 text-3xl font-bold">{booking.movieTitle}</h2>
            {booking.context && <p className="mt-2 text-secondary">{booking.context.movie.language} · {booking.context.movie.durationMinutes} min</p>}

            <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
              <TicketDetail label="Theatre" value={booking.theatreName} />
              <TicketDetail label="Screen" value={booking.screenName} />
              <TicketDetail label="Date" value={formatDateTimeDate(booking.showTime)} />
              <TicketDetail label="Showtime" value={formatTime(booking.showTime)} />
              <TicketDetail label="Seats" value={booking.seatNumbers.join(", ")} />
              <TicketDetail label="Booking ID" value={String(booking.id)} />
            </div>
            <div className="mt-7 flex items-center justify-between border-t border-dashed border-gray-600 pt-5">
              <span className="text-secondary">Total amount</span>
              <strong className="text-xl">₹{booking.totalAmount.toFixed(2)}</strong>
            </div>
            <p className="mt-4 text-xs text-secondary">Status: {booking.status}</p>
          </div>
        </div>
      </article>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row print:hidden">
        <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-700 px-5 py-3 font-semibold hover:bg-card">
          <Printer size={18} /> Print ticket
        </button>
        <Link to="/my-bookings" className="rounded-lg bg-primary px-5 py-3 text-center font-semibold hover:bg-red-700">My Bookings</Link>
        <Link to="/" className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-700 px-5 py-3 font-semibold hover:bg-card">
          <Home size={18} /> Back to Home
        </Link>
      </div>
    </main>
  );
}

function TicketDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs uppercase tracking-wide text-secondary">{label}</p>
      <p className="mt-1 break-words font-semibold">{value}</p>
    </div>
  );
}