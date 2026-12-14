import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, LoaderCircle, MapPin, Ticket, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { isDemoMode } from "../config/appConfig";
import { bookingService } from "../services/bookingService";
import type { Booking } from "../types/booking";
import { getErrorMessage } from "../utils/getErrorMessage";

type BookingTab = "upcoming" | "previous";

function localToday(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<BookingTab>("upcoming");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await bookingService.listMine());
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Your bookings could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    bookingService.listMine()
      .then((items) => {
        if (active) setBookings(items);
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Your bookings could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredBookings = useMemo(() => bookings.filter((booking) => {
    const upcoming = booking.status === "CONFIRMED" && booking.show.date >= localToday();
    return activeTab === "upcoming" ? upcoming : !upcoming;
  }), [activeTab, bookings]);

  const cancelBooking = async (booking: Booking) => {
    if (!isDemoMode || booking.status !== "CONFIRMED") {
      return;
    }
    if (!window.confirm(`Cancel demo booking ${booking.bookingId}?`)) {
      return;
    }
    try {
      await bookingService.cancel(booking.id);
      toast.success("Demo booking cancelled.");
      await loadBookings();
    } catch (cancelError) {
      toast.error(getErrorMessage(cancelError, "The booking could not be cancelled."));
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Your account</p>
          <h1 className="mt-2 text-4xl font-bold">My Bookings</h1>
          <p className="mt-2 text-secondary">Keep track of your cinema plans and booking details.</p>
        </div>
        <Link to="/movies" className="rounded-lg bg-primary px-5 py-3 font-semibold hover:bg-red-700">Book a movie</Link>
      </div>

      {isDemoMode && (
        <p className="mb-6 rounded-lg border border-amber-700/60 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Demo bookings are stored in this browser only and are not valid for cinema entry.
        </p>
      )}

      <div className="mb-6 flex gap-2 border-b border-gray-800">
        {(["upcoming", "previous"] as const).map((tab) => (
          <button
            type="button"
            key={tab}
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`border-b-2 px-4 py-3 text-sm font-semibold capitalize ${
              activeTab === tab ? "border-primary text-white" : "border-transparent text-secondary"
            }`}
          >
            {tab} bookings
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-56 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading bookings...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-8 text-center">
          <p>{error}</p>
          <button type="button" onClick={() => void loadBookings()} className="mt-4 rounded-lg bg-primary px-4 py-2 font-semibold">Try again</button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-gray-800 bg-card px-6 py-14 text-center">
          <Ticket size={36} className="mx-auto text-secondary" />
          <h2 className="mt-4 text-xl font-bold">No {activeTab} bookings</h2>
          <p className="mt-2 text-secondary">{activeTab === "upcoming" ? "Choose a movie and your next cinema outing will appear here." : "Completed or cancelled bookings will appear here."}</p>
          <Link to="/movies" className="mt-5 inline-block rounded-lg bg-primary px-5 py-3 font-semibold">Explore movies</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <article key={booking.id} className="overflow-hidden rounded-xl border border-gray-800 bg-card">
              {booking.isDemo && <div className="bg-amber-400 px-4 py-1 text-center text-xs font-bold tracking-wider text-gray-950">DEMO BOOKING</div>}
              <div className="grid gap-5 p-4 sm:grid-cols-[90px_1fr_auto] sm:items-center sm:p-5">
                <img src={booking.movie.posterUrl} alt={`${booking.movie.title} poster`} className="h-32 w-24 rounded-lg object-cover" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold">{booking.movie.title}</h2>
                      <p className="mt-1 text-sm text-secondary">Booking ID: {booking.bookingId}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      booking.status === "CONFIRMED" ? "bg-green-950 text-green-300" : "bg-gray-800 text-secondary"
                    }`}>{booking.status}</span>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-secondary sm:grid-cols-2">
                    <p className="flex items-center gap-2"><MapPin size={15} />{booking.theatre.name} · {booking.theatre.location}</p>
                    <p className="flex items-center gap-2"><CalendarDays size={15} />{formatDate(booking.show.date)} · {booking.show.time}</p>
                    <p>Seats: <strong className="text-white">{booking.seats.join(", ")}</strong></p>
                    <p>Amount: <strong className="text-white">₹{booking.totalAmount.toFixed(2)}</strong></p>
                  </div>
                </div>
                {isDemoMode && booking.status === "CONFIRMED" && (
                  <button type="button" onClick={() => void cancelBooking(booking)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-700 px-4 py-2 text-sm text-secondary hover:border-red-700 hover:text-red-300">
                    <XCircle size={16} /> Cancel demo
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}