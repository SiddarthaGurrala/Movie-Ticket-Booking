import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Home, Printer, Ticket, TriangleAlert } from "lucide-react";
import type { Booking } from "../types/booking";

interface ConfirmationState {
  booking?: Booking;
}

function formatDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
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
        <h1 className="mt-4 text-3xl font-bold">Booking {booking.isDemo ? "created" : "confirmed"}</h1>
        <p className="mt-2 text-secondary">
          {booking.isDemo
            ? "This is a simulated demo booking. No payment or seat reservation was made."
            : "Your booking was confirmed by the booking service."}
        </p>
      </div>

      <article className="overflow-hidden rounded-2xl border border-gray-700 bg-card shadow-2xl">
        {booking.isDemo && (
          <div className="bg-amber-400 px-5 py-2 text-center text-xs font-extrabold tracking-[0.16em] text-gray-950">
            DEMO BOOKING · NOT A REAL TICKET
          </div>
        )}
        <div className="grid sm:grid-cols-[200px_1fr]">
          <img
            src={booking.movie.posterUrl}
            alt={`${booking.movie.title} poster`}
            className="h-64 w-full object-cover sm:h-full sm:min-h-[420px]"
          />
          <div className="p-5 sm:p-8">
            <div className="flex items-center gap-2 text-primary"><Ticket size={21} /><span className="text-sm font-bold uppercase tracking-widest">CineBook digital ticket</span></div>
            <h2 className="mt-5 text-3xl font-bold">{booking.movie.title}</h2>
            <p className="mt-2 text-secondary">{booking.movie.language} · {booking.movie.duration} min</p>

            <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
              <TicketDetail label="Theatre" value={booking.theatre.name} />
              <TicketDetail label="Location" value={booking.theatre.location} />
              <TicketDetail label="Date" value={formatDate(booking.show.date)} />
              <TicketDetail label="Showtime" value={booking.show.time} />
              <TicketDetail label="Seats" value={booking.seats.join(", ")} />
              <TicketDetail label="Booking ID" value={booking.bookingId} />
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