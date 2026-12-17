import { ArrowRight, CalendarDays, Clock3, MapPin, Ticket } from "lucide-react";
import type { Movie } from "../../types/movie";
import type { Show } from "../../types/show";
import type { Theatre } from "../../types/theatre";
import type { ShowSeat } from "../../types/booking";
import { formatTime } from "../../utils/dateTime";
import { getPosterImageUrl } from "../../utils/getPosterImageUrl";

interface BookingSummaryProps {
  movie: Movie;
  theatre: Theatre;
  show: Show;
  selectedSeats: ShowSeat[];
  onContinue: () => void;
  isSubmitting?: boolean;
}

function formatDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
}

export default function BookingSummary({
  movie,
  theatre,
  show,
  selectedSeats,
  onContinue,
  isSubmitting = false,
}: BookingSummaryProps) {
  const total = selectedSeats.length * show.ticketPrice;

  return (
    <aside className="rounded-2xl border border-gray-800 bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-4">
        <img
          src={getPosterImageUrl(movie.posterUrl) ?? ""}
          alt=""
          className="h-24 w-16 rounded-lg object-cover"
        />
        <div className="min-w-0">
          <h2 className="text-xl font-bold">{movie.title}</h2>
          <p className="mt-1 text-sm text-secondary">{movie.language} · {movie.durationMinutes} min</p>
        </div>
      </div>

      <div className="space-y-3 border-y border-gray-700 py-4 text-sm">
        <p className="flex items-start gap-3 text-secondary"><MapPin size={17} className="mt-0.5 shrink-0 text-primary" /><span><strong className="block text-white">{theatre.name}</strong>{theatre.city} · {theatre.address}</span></p>
        <p className="flex items-center gap-3 text-secondary"><CalendarDays size={17} className="text-primary" />{formatDate(show.startTime.slice(0, 10))}</p>
        <p className="flex items-center gap-3 text-secondary"><Clock3 size={17} className="text-primary" />{formatTime(show.startTime)}</p>
      </div>

      <div className="py-4">
        <p className="text-sm font-semibold">Seats</p>
        <p className="mt-1 min-h-5 break-words text-sm text-secondary">
          {selectedSeats.length ? selectedSeats.map((seat) => seat.seatNumber).join(", ") : "Choose seats to continue"}
        </p>
      </div>

      <div className="space-y-2 border-t border-gray-700 pt-4 text-sm">
        <div className="flex justify-between text-secondary">
          <span>{selectedSeats.length} ticket{selectedSeats.length === 1 ? "" : "s"} × ₹{show.ticketPrice.toFixed(2)}</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between pt-2 text-base font-bold">
          <span>Total amount</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onContinue}
        disabled={!selectedSeats.length || isSubmitting}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Ticket size={18} />
        {isSubmitting ? "Confirming..." : "Confirm booking"}
        {!isSubmitting && <ArrowRight size={17} />}
      </button>
      {!selectedSeats.length && (
        <p className="mt-2 text-center text-xs text-secondary">Select at least one available seat.</p>
      )}
    </aside>
  );
}