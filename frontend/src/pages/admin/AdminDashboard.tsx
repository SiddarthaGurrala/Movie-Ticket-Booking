import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Clapperboard, LoaderCircle, MapPin, Monitor, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { bookingService } from "../../services/bookingService";
import { movieService } from "../../services/movieService";
import { showService } from "../../services/showService";
import { screenService } from "../../services/screenService";
import { theatreService } from "../../services/theatreService";
import { getErrorMessage } from "../../utils/getErrorMessage";

interface DashboardCounts {
  movies: number;
  theatres: number;
  screens: number;
  shows: number;
  bookings: number;
}

const cards = [
  { key: "movies", label: "Movies", icon: Clapperboard, href: "/admin/movies", color: "text-red-400" },
  { key: "theatres", label: "Theatres", icon: MapPin, href: "/admin/theatres", color: "text-blue-400" },
  { key: "screens", label: "Screens", icon: Monitor, href: "/admin/screens", color: "text-purple-400" },
  { key: "shows", label: "Shows", icon: CalendarDays, href: "/admin/shows", color: "text-green-400" },
  { key: "bookings", label: "Bookings", icon: Ticket, href: "/admin/bookings", color: "text-amber-400" },
] as const;

export default function AdminDashboard() {
  const [counts, setCounts] = useState<DashboardCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCounts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [movies, theatres, screens, shows, bookings] = await Promise.all([
        movieService.list(),
        theatreService.list(),
        screenService.list(),
        showService.list(),
        bookingService.listAll(),
      ]);
      setCounts({
        movies: movies.length,
        theatres: theatres.length,
        screens: screens.length,
        shows: shows.length,
        bookings: bookings.length,
      });
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Dashboard data could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      movieService.list(),
      theatreService.list(),
      screenService.list(),
      showService.list(),
      bookingService.listAll(),
    ])
      .then(([movies, theatres, screens, shows, bookings]) => {
        if (active) {
          setCounts({
            movies: movies.length,
            theatres: theatres.length,
            screens: screens.length,
            shows: shows.length,
            bookings: bookings.length,
          });
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Dashboard data could not be loaded."));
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
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">CineBook administration</p>
      <h1 className="mt-2 text-4xl font-bold">Dashboard</h1>
      <p className="mt-2 text-secondary">Manage the catalogue and keep show listings up to date.</p>
      <div className="mt-7"><AdminNavigation /></div>

      {loading ? (
        <div className="flex min-h-52 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading dashboard...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-7 text-center">
          <p>{error}</p>
          <button type="button" onClick={() => void loadCounts()} className="mt-4 rounded-lg bg-primary px-4 py-2 font-semibold">Try again</button>
        </div>
      ) : counts && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ key, label, icon: Icon, href, color }) => (
            <Link key={key} to={href} className="rounded-2xl border border-gray-800 bg-card p-6 transition hover:border-gray-600 hover:bg-gray-800/60">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-secondary">{label}</span>
                <Icon className={color} size={22} />
              </div>
              <p className="mt-5 text-4xl font-bold">{counts[key]}</p>
              <p className="mt-2 text-xs text-secondary">Manage {label.toLowerCase()}</p>
            </Link>
          ))}
        </div>
      )}
      <p className="mt-6 text-xs text-secondary">
        Counts are loaded directly from the configured backend API.
      </p>
    </main>
  );
}