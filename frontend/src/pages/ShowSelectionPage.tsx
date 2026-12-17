import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock3, LoaderCircle, MapPin } from "lucide-react";
import { movieService } from "../services/movieService";
import { showService } from "../services/showService";
import { theatreService } from "../services/theatreService";
import type { Movie } from "../types/movie";
import type { Show } from "../types/show";
import type { Theatre } from "../types/theatre";
import { getErrorMessage } from "../utils/getErrorMessage";
import { formatTime } from "../utils/dateTime";

export default function ShowSelectionPage() {
  const { id } = useParams();
  const dates = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    return date;
  }), []);
  const [selectedDate, setSelectedDate] = useState(() => localDate(dates[0]));
  const [movie, setMovie] = useState<Movie | null>(null);
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadMovieAndTheatres() {
      if (!id || !Number.isInteger(Number(id))) {
        setError("Movie not found.");
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [loadedMovie, loadedTheatres, loadedShows] = await Promise.all([
          movieService.getById(Number(id)),
          theatreService.list(),
          showService.listForMovie(Number(id), selectedDate),
        ]);
        if (active) {
          setMovie(loadedMovie);
          setTheatres(loadedTheatres);
          setShows(loadedShows);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(getErrorMessage(loadError, "Show times could not be loaded."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    void loadMovieAndTheatres();
    return () => {
      active = false;
    };
  }, [id, selectedDate]);

  function localDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDate(date: string): string {
    const parsed = new Date(`${date}T00:00:00`);
    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <Link to={`/movies/${id}`} className="mb-6 inline-flex items-center gap-2 text-secondary hover:text-white">
        <ArrowLeft size={20} /> Back to movie
      </Link>

      {loading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-secondary">
          <LoaderCircle className="animate-spin" /> Loading shows...
        </div>
      )}
      {!loading && error && (
        <div className="rounded-xl border border-red-900 bg-card p-8 text-center">
          <h1 className="text-2xl font-bold">Unable to load showtimes</h1>
          <p className="mt-2 text-secondary">{error}</p>
        </div>
      )}
      {!loading && !error && movie && (
        <>
          <h1 className="text-4xl font-bold">{movie.title}</h1>
          <p className="mt-3 text-secondary">{movie.genre} · {movie.language} · {movie.durationMinutes} mins</p>
          <div className="mb-5 mt-10 flex items-center gap-2">
            <CalendarDays className="text-primary" />
            <h2 className="text-xl font-bold">Select date</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-4">
            {dates.map((date) => {
              const dateValue = localDate(date);
              const active = selectedDate === dateValue;
              return (
                <button
                  type="button"
                  key={dateValue}
                  aria-pressed={active}
                  onClick={() => setSelectedDate(dateValue)}
                  className={`min-w-20 rounded-xl border p-4 transition ${
                    active ? "border-primary bg-primary" : "border-gray-700 bg-card hover:border-primary"
                  }`}
                >
                  <span className="block text-sm">{date.toLocaleDateString("en-IN", { weekday: "short" })}</span>
                  <span className="block text-2xl font-bold">{date.getDate()}</span>
                  <span className="block text-sm">{date.toLocaleDateString("en-IN", { month: "short" })}</span>
                </button>
              );
            })}
          </div>

          <h2 className="mb-6 mt-10 text-2xl font-bold">Available theatres</h2>
          {theatres.length === 0 ? (
            <p className="rounded-xl bg-card p-8 text-center text-secondary">No theatres are currently available.</p>
          ) : (
            <div className="space-y-5">
              {theatres.map((theatre) => {
                const theatreShows = shows.filter((show) => show.theatreId === theatre.id);
                return (
                  <section key={theatre.id} className="rounded-xl border border-gray-800 bg-card p-5 sm:p-6">
                    <h3 className="text-xl font-bold">{theatre.name}</h3>
                    <p className="mt-2 flex items-center gap-2 text-sm text-secondary"><MapPin size={16} />{theatre.city} · {theatre.address}</p>
                    {theatreShows.length > 0 ? (
                      <div className="mt-6 flex flex-wrap gap-3">
                        {theatreShows.map((show) => (
                          <Link
                            key={show.id}
                            to={`/shows/${encodeURIComponent(String(show.id))}/seats`}
                            state={{ movie, theatre, show }}
                            className="min-w-36 rounded-lg border border-green-700 px-5 py-3 text-center text-green-300 transition hover:bg-green-700 hover:text-white"
                          >
                            <span className="flex items-center justify-center gap-2"><Clock3 size={15} />{formatTime(show.startTime)}</span>
                            <span className="mt-1 block text-xs">₹{show.ticketPrice} per ticket</span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-5 text-sm text-secondary">No shows for this date.</p>
                    )}
                    <p className="mt-2 text-xs text-secondary">{formatDate(selectedDate)}</p>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}