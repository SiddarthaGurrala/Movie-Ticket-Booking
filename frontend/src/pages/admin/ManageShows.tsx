import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import AdminDialog from "../../components/admin/AdminDialog";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { showSchema } from "../../schemas/showSchema";
import type { ShowFormData, ShowFormInput } from "../../schemas/showSchema";
import { movieService } from "../../services/movieService";
import { screenService } from "../../services/screenService";
import { showService } from "../../services/showService";
import type { Movie } from "../../types/movie";
import type { Screen } from "../../types/booking";
import type { Show } from "../../types/show";
import { formatDateTimeDate, formatTime } from "../../utils/dateTime";
import { getErrorMessage } from "../../utils/getErrorMessage";

function localInputDate(hoursFromNow: number): string {
  const date = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const emptyShow: ShowFormInput = {
  movieId: 0,
  screenId: 0,
  startTime: localInputDate(2),
  endTime: localInputDate(5),
  ticketPrice: 250,
};
const fieldClass = "w-full rounded-lg border border-gray-700 bg-background px-3 py-2.5 text-white outline-none focus:border-primary";

export default function ManageShows() {
  const [shows, setShows] = useState<Show[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ShowFormInput, unknown, ShowFormData>({
    resolver: zodResolver(showSchema),
    defaultValues: emptyShow,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [loadedShows, loadedMovies, loadedScreens] = await Promise.all([
        showService.list(),
        movieService.list(),
        screenService.list(),
      ]);
      setShows(loadedShows);
      setMovies(loadedMovies);
      setScreens(loadedScreens);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Shows could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([showService.list(), movieService.list(), screenService.list()])
      .then(([loadedShows, loadedMovies, loadedScreens]) => {
        if (active) {
          setShows(loadedShows);
          setMovies(loadedMovies);
          setScreens(loadedScreens);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Shows could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openForm = () => {
    reset({
      ...emptyShow,
      movieId: movies[0]?.id ?? 0,
      screenId: screens[0]?.id ?? 0,
      startTime: localInputDate(2),
      endTime: localInputDate(5),
    });
    setFormOpen(true);
  };

  const saveShow = async (data: ShowFormData) => {
    const movie = movies.find((item) => item.id === data.movieId);
    if (!movie) {
      toast.error("Select an available movie.");
      return;
    }
    const duration = (new Date(data.endTime).getTime() - new Date(data.startTime).getTime()) / 60000;
    if (duration < movie.durationMinutes) {
      toast.error(`The show must run for at least ${movie.durationMinutes} minutes.`);
      return;
    }
    try {
      await showService.create(data);
      toast.success("Show scheduled.");
      setFormOpen(false);
      await loadData();
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, "Show could not be scheduled."));
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold">Manage Shows</h1>
      <p className="mt-2 text-secondary">Schedule screenings using a movie and a screen with configured seats.</p>
      <div className="mt-7"><AdminNavigation /></div>
      <div className="mb-5 flex justify-end">
        <button type="button" onClick={openForm} disabled={!movies.length || !screens.length} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold hover:bg-red-700 disabled:opacity-50"><Plus size={18} /> Schedule show</button>
      </div>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading shows...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-6 text-center"><p>{error}</p><button type="button" onClick={() => void loadData()} className="mt-3 rounded-lg bg-primary px-4 py-2">Try again</button></div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-gray-700 text-secondary"><tr><th className="px-4 py-3">Movie</th><th className="px-4 py-3">Theatre / screen</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Ticket price</th></tr></thead>
            <tbody className="divide-y divide-gray-800">
              {shows.map((show) => (
                <tr key={show.id}>
                  <td className="px-4 py-3 font-semibold">{show.movieTitle}</td>
                  <td className="px-4 py-3 text-secondary">{show.theatreName} · {show.screenName}</td>
                  <td className="px-4 py-3 text-secondary">{formatDateTimeDate(show.startTime)}</td>
                  <td className="px-4 py-3 text-secondary">{formatTime(show.startTime)} – {formatTime(show.endTime)}</td>
                  <td className="px-4 py-3 text-secondary">₹{show.ticketPrice}</td>
                </tr>
              ))}
              {shows.length === 0 && <tr><td colSpan={5} className="px-4 py-12 text-center text-secondary">No upcoming shows scheduled.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && !movies.length && <p className="mt-4 text-sm text-secondary">Add a movie before scheduling a show.</p>}
      {!loading && !error && movies.length > 0 && !screens.length && <p className="mt-4 text-sm text-secondary">Create a screen and add seats before scheduling a show.</p>}

      {formOpen && (
        <AdminDialog title="Schedule a show" onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSubmit(saveShow)} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium">Movie
              <select {...register("movieId", { valueAsNumber: true })} className={fieldClass}><option value={0}>Select a movie</option>{movies.map((movie) => <option key={movie.id} value={movie.id}>{movie.title} ({movie.durationMinutes} min)</option>)}</select>
              {errors.movieId?.message && <span className="block text-xs text-red-400">{errors.movieId.message}</span>}
            </label>
            <label className="block space-y-1.5 text-sm font-medium">Screen
              <select {...register("screenId", { valueAsNumber: true })} className={fieldClass}><option value={0}>Select a screen</option>{screens.map((screen) => <option key={screen.id} value={screen.id}>{screen.theatreName} — {screen.name}</option>)}</select>
              {errors.screenId?.message && <span className="block text-xs text-red-400">{errors.screenId.message}</span>}
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium">Start time
                <input type="datetime-local" min={localInputDate(0)} {...register("startTime")} className={fieldClass} />
                {errors.startTime?.message && <span className="block text-xs text-red-400">{errors.startTime.message}</span>}
              </label>
              <label className="block space-y-1.5 text-sm font-medium">End time
                <input type="datetime-local" min={localInputDate(0)} {...register("endTime")} className={fieldClass} />
                {errors.endTime?.message && <span className="block text-xs text-red-400">{errors.endTime.message}</span>}
              </label>
              <label className="block space-y-1.5 text-sm font-medium sm:col-span-2">Ticket price (₹)
                <input type="number" min="0.01" step="0.01" {...register("ticketPrice", { valueAsNumber: true })} className={fieldClass} />
                {errors.ticketPrice?.message && <span className="block text-xs text-red-400">{errors.ticketPrice.message}</span>}
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-700 px-4 py-2.5">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary px-5 py-2.5 font-semibold disabled:opacity-60">{isSubmitting ? "Scheduling..." : "Schedule show"}</button>
            </div>
          </form>
        </AdminDialog>
      )}
    </main>
  );
}
