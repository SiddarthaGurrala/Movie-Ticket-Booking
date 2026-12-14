import { useCallback, useEffect, useState } from "react";
import { Edit2, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import AdminDialog from "../../components/admin/AdminDialog";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { showSchema } from "../../schemas/showSchema";
import type { ShowFormData, ShowFormInput } from "../../schemas/showSchema";
import { movieService } from "../../services/movieService";
import { showService } from "../../services/showService";
import { theatreService } from "../../services/theatreService";
import type { Movie } from "../../types/movie";
import type { Show } from "../../types/show";
import type { Theatre } from "../../types/theatre";
import { getErrorMessage } from "../../utils/getErrorMessage";

const today = new Date();
const emptyShow: ShowFormData = {
  movieId: 0,
  theatreId: 0,
  date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
  time: "07:00 PM",
  price: 250,
};
const fieldClass = "w-full rounded-lg border border-gray-700 bg-background px-3 py-2.5 text-white outline-none focus:border-primary";

export default function ManageShows() {
  const [shows, setShows] = useState<Show[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [editing, setEditing] = useState<Show | null>(null);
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
      const [loadedShows, loadedMovies, loadedTheatres] = await Promise.all([
        showService.list(),
        movieService.list(),
        theatreService.list(),
      ]);
      setShows(loadedShows);
      setMovies(loadedMovies);
      setTheatres(loadedTheatres);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Shows could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([showService.list(), movieService.list(), theatreService.list()])
      .then(([loadedShows, loadedMovies, loadedTheatres]) => {
        if (active) {
          setShows(loadedShows);
          setMovies(loadedMovies);
          setTheatres(loadedTheatres);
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

  const openForm = (show?: Show) => {
    setEditing(show ?? null);
    reset(show ?? {
      ...emptyShow,
      movieId: movies[0]?.id ?? 0,
      theatreId: theatres[0]?.id ?? 0,
    });
    setFormOpen(true);
  };

  const saveShow = async (data: ShowFormData) => {
    try {
      if (editing) {
        await showService.update(String(editing.id), data);
        toast.success("Show updated.");
      } else {
        await showService.create(data);
        toast.success("Show added.");
      }
      setFormOpen(false);
      await loadData();
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, "Show could not be saved."));
    }
  };

  const deleteShow = async (show: Show) => {
    if (!window.confirm(`Delete this ${show.time} show? This cannot be undone.`)) {
      return;
    }
    try {
      await showService.remove(String(show.id));
      toast.success("Show deleted.");
      await loadData();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Show could not be deleted."));
    }
  };

  const movieName = (id: number) => movies.find((movie) => movie.id === id)?.title ?? `Movie #${id}`;
  const theatreName = (id: number) => theatres.find((theatre) => theatre.id === id)?.name ?? `Theatre #${id}`;

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold">Manage Shows</h1>
      <p className="mt-2 text-secondary">Schedule screenings and configure ticket prices.</p>
      <div className="mt-7"><AdminNavigation /></div>
      <div className="mb-5 flex justify-end">
        <button type="button" onClick={() => openForm()} disabled={!movies.length || !theatres.length} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold hover:bg-red-700 disabled:opacity-50"><Plus size={18} /> Add show</button>
      </div>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading shows...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-6 text-center"><p>{error}</p><button type="button" onClick={() => void loadData()} className="mt-3 rounded-lg bg-primary px-4 py-2">Try again</button></div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-gray-700 text-secondary"><tr><th className="px-4 py-3">Movie</th><th className="px-4 py-3">Theatre</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Ticket price</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-800">
              {shows.map((show) => (
                <tr key={show.id}>
                  <td className="px-4 py-3 font-semibold">{movieName(show.movieId)}</td><td className="px-4 py-3 text-secondary">{theatreName(show.theatreId)}</td><td className="px-4 py-3 text-secondary">{show.date}</td><td className="px-4 py-3 text-secondary">{show.time}</td><td className="px-4 py-3 text-secondary">₹{show.price}</td>
                  <td className="px-4 py-3"><div className="flex gap-2"><button type="button" onClick={() => openForm(show)} aria-label={`Edit show ${show.id}`} className="rounded-lg border border-gray-700 p-2 hover:text-blue-300"><Edit2 size={16} /></button><button type="button" onClick={() => void deleteShow(show)} aria-label={`Delete show ${show.id}`} className="rounded-lg border border-gray-700 p-2 hover:text-red-300"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
              {shows.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-secondary">No shows scheduled.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {formOpen && (
        <AdminDialog title={editing ? "Edit show" : "Schedule a show"} onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSubmit(saveShow)} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium">Movie
              <select {...register("movieId", { valueAsNumber: true })} className={fieldClass}><option value={0}>Select a movie</option>{movies.map((movie) => <option key={movie.id} value={movie.id}>{movie.title}</option>)}</select>
              {errors.movieId?.message && <span className="block text-xs text-red-400">{errors.movieId.message}</span>}
            </label>
            <label className="block space-y-1.5 text-sm font-medium">Theatre
              <select {...register("theatreId", { valueAsNumber: true })} className={fieldClass}><option value={0}>Select a theatre</option>{theatres.map((theatre) => <option key={theatre.id} value={theatre.id}>{theatre.name} — {theatre.location}</option>)}</select>
              {errors.theatreId?.message && <span className="block text-xs text-red-400">{errors.theatreId.message}</span>}
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium">Date
                <input type="date" min={emptyShow.date} {...register("date")} className={fieldClass} />
                {errors.date?.message && <span className="block text-xs text-red-400">{errors.date.message}</span>}
              </label>
              <label className="block space-y-1.5 text-sm font-medium">Time
                <input type="text" placeholder="e.g. 07:00 PM" {...register("time")} className={fieldClass} />
                {errors.time?.message && <span className="block text-xs text-red-400">{errors.time.message}</span>}
              </label>
              <label className="block space-y-1.5 text-sm font-medium sm:col-span-2">Ticket price (₹)
                <input type="number" min="1" step="0.01" {...register("price", { valueAsNumber: true })} className={fieldClass} />
                {errors.price?.message && <span className="block text-xs text-red-400">{errors.price.message}</span>}
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-700 px-4 py-2.5">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary px-5 py-2.5 font-semibold disabled:opacity-60">{isSubmitting ? "Saving..." : editing ? "Save changes" : "Schedule show"}</button>
            </div>
          </form>
        </AdminDialog>
      )}
    </main>
  );
}