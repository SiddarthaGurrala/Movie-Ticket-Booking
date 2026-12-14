import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Edit2, LoaderCircle, Plus, Search, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import AdminDialog from "../../components/admin/AdminDialog";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { movieService } from "../../services/movieService";
import type { Movie } from "../../types/movie";
import { movieSchema } from "../../schemas/movieSchema";
import type { MovieFormData, MovieFormInput } from "../../schemas/movieSchema";
import { getErrorMessage } from "../../utils/getErrorMessage";

const emptyMovie: MovieFormData = {
  title: "",
  description: "",
  genre: "",
  duration: 120,
  language: "",
  rating: 0,
  posterUrl: "",
};

const fieldClass = "w-full rounded-lg border border-gray-700 bg-background px-3 py-2.5 text-white outline-none focus:border-primary";

export default function ManageMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [editing, setEditing] = useState<Movie | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MovieFormInput, unknown, MovieFormData>({
    resolver: zodResolver(movieSchema),
    defaultValues: emptyMovie,
  });

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setMovies(await movieService.list());
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Movies could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    movieService.list()
      .then((items) => {
        if (active) setMovies(items);
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Movies could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openForm = (movie?: Movie) => {
    setEditing(movie ?? null);
    reset(movie ?? emptyMovie);
    setFormOpen(true);
  };

  const saveMovie = async (data: MovieFormData) => {
    try {
      if (editing) {
        await movieService.update(editing.id, data);
        toast.success("Movie updated.");
      } else {
        await movieService.create(data);
        toast.success("Movie added.");
      }
      setFormOpen(false);
      await loadMovies();
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, "Movie could not be saved."));
    }
  };

  const deleteMovie = async (movie: Movie) => {
    if (!window.confirm(`Delete "${movie.title}"? This cannot be undone.`)) {
      return;
    }
    try {
      await movieService.remove(movie.id);
      toast.success("Movie deleted.");
      await loadMovies();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Movie could not be deleted."));
    }
  };

  const filteredMovies = movies.filter((movie) =>
    `${movie.title} ${movie.genre}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold">Manage Movies</h1>
      <p className="mt-2 text-secondary">Create and maintain the movie catalogue.</p>
      <div className="mt-7"><AdminNavigation /></div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <label className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search size={18} className="absolute left-3 top-3 text-secondary" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or genre" aria-label="Search movies" className={`${fieldClass} pl-10`} />
        </label>
        <button type="button" onClick={() => openForm()} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold hover:bg-red-700"><Plus size={18} /> Add movie</button>
      </div>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading movies...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-6 text-center"><p>{error}</p><button type="button" onClick={() => void loadMovies()} className="mt-3 rounded-lg bg-primary px-4 py-2">Try again</button></div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-gray-700 text-secondary"><tr><th className="px-4 py-3">Movie</th><th className="px-4 py-3">Genre</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Rating</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-800">
              {filteredMovies.map((movie) => (
                <tr key={movie.id}>
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><img src={movie.posterUrl} alt="" className="h-14 w-10 rounded object-cover" /><span className="font-semibold">{movie.title}</span></div></td>
                  <td className="px-4 py-3 text-secondary">{movie.genre}</td><td className="px-4 py-3 text-secondary">{movie.duration} min</td><td className="px-4 py-3 text-secondary">{movie.rating}/10</td>
                  <td className="px-4 py-3"><div className="flex gap-2"><button type="button" onClick={() => openForm(movie)} aria-label={`Edit ${movie.title}`} className="rounded-lg border border-gray-700 p-2 hover:text-blue-300"><Edit2 size={16} /></button><button type="button" onClick={() => void deleteMovie(movie)} aria-label={`Delete ${movie.title}`} className="rounded-lg border border-gray-700 p-2 hover:text-red-300"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
              {filteredMovies.length === 0 && <tr><td colSpan={5} className="px-4 py-12 text-center text-secondary">No movies match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {formOpen && (
        <AdminDialog title={editing ? `Edit ${editing.title}` : "Add movie"} onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSubmit(saveMovie)} className="space-y-4">
            <FormField label="Title" error={errors.title?.message}><input {...register("title")} className={fieldClass} /></FormField>
            <FormField label="Description" error={errors.description?.message}><textarea {...register("description")} rows={3} className={fieldClass} /></FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Genre" error={errors.genre?.message}><input {...register("genre")} className={fieldClass} /></FormField>
              <FormField label="Language" error={errors.language?.message}><input {...register("language")} className={fieldClass} /></FormField>
              <FormField label="Duration (minutes)" error={errors.duration?.message}><input type="number" min="1" {...register("duration", { valueAsNumber: true })} className={fieldClass} /></FormField>
              <FormField label="Rating (0–10)" error={errors.rating?.message}><input type="number" min="0" max="10" step="0.1" {...register("rating", { valueAsNumber: true })} className={fieldClass} /></FormField>
            </div>
            <FormField label="Poster image URL" error={errors.posterUrl?.message}><input type="url" {...register("posterUrl")} className={fieldClass} /></FormField>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-700 px-4 py-2.5">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary px-5 py-2.5 font-semibold disabled:opacity-60">{isSubmitting ? "Saving..." : editing ? "Save changes" : "Add movie"}</button>
            </div>
          </form>
        </AdminDialog>
      )}
    </main>
  );
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      {label}
      {children}
      {error && <span className="block text-xs text-red-400">{error}</span>}
    </label>
  );
}