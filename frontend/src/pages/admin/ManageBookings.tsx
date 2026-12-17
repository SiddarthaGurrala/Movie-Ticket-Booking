import { useCallback, useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { bookingService } from "../../services/bookingService";
import type { Booking } from "../../types/booking";
import { formatDateTimeDate, formatTime } from "../../utils/dateTime";
import { getErrorMessage } from "../../utils/getErrorMessage";

export default function ManageBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await bookingService.listAll());
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Bookings could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    bookingService.listAll()
      .then((items) => {
        if (active) setBookings(items);
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Bookings could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold">Manage Bookings</h1>
      <p className="mt-2 text-secondary">Read-only booking records available to administrators.</p>
      <div className="mt-7"><AdminNavigation /></div>
      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading bookings...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-6 text-center"><p>{error}</p><button type="button" onClick={() => void loadBookings()} className="mt-3 rounded-lg bg-primary px-4 py-2">Try again</button></div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-card">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-gray-700 text-secondary"><tr><th className="px-4 py-3">Booking</th><th className="px-4 py-3">Customer ID</th><th className="px-4 py-3">Movie</th><th className="px-4 py-3">Theatre / screen</th><th className="px-4 py-3">Showtime</th><th className="px-4 py-3">Seats</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-gray-800">
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="px-4 py-3">{booking.id}</td><td className="px-4 py-3">{booking.userId}</td><td className="px-4 py-3 font-semibold">{booking.movieTitle}</td>
                  <td className="px-4 py-3 text-secondary">{booking.theatreName} · {booking.screenName}</td>
                  <td className="px-4 py-3 text-secondary">{formatDateTimeDate(booking.showTime)} {formatTime(booking.showTime)}</td>
                  <td className="px-4 py-3 text-secondary">{booking.seatNumbers.join(", ")}</td><td className="px-4 py-3">₹{booking.totalAmount.toFixed(2)}</td><td className="px-4 py-3">{booking.status}</td>
                </tr>
              ))}
              {!bookings.length && <tr><td colSpan={8} className="px-4 py-12 text-center text-secondary">No bookings found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
