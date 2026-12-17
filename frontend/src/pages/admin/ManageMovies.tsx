import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Edit2, ImagePlus, LoaderCircle, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import AdminDialog from "../../components/admin/AdminDialog";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { movieService } from "../../services/movieService";
import type { Movie } from "../../types/movie";
import { movieSchema } from "../../schemas/movieSchema";
import type { MovieFormInput, MovieFormData } from "../../schemas/movieSchema";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { getPosterImageUrl } from "../../utils/getPosterImageUrl";

const emptyMovie: MovieFormInput = {
  title: "",
  description: "",
  genre: "",
  durationMinutes: 120,
  language: "",
  releaseDate: "",
  posterUrl: "",
};

const fieldClass = "w-full rounded-lg border border-gray-700 bg-background px-3 py-2.5 text-white outline-none focus:border-primary";
const MAX_POSTER_SIZE = 5 * 1024 * 1024;
const POSTER_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export default function ManageMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [editing, setEditing] = useState<Movie | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [posterMode, setPosterMode] = useState<"upload" | "url">("upload");
  const [selectedPoster, setSelectedPoster] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [posterError, setPosterError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MovieFormInput, unknown, MovieFormData>({
    resolver: zodResolver(movieSchema),
    defaultValues: emptyMovie,
  });
  const posterUrl = useWatch({ control, name: "posterUrl" });

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const replaceSelectedPoster = (file: File | null) => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = file ? URL.createObjectURL(file) : null;
    setPreviewUrl(previewUrlRef.current);
    setSelectedPoster(file);
  };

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
    replaceSelectedPoster(null);
    setPosterError("");
    setUploadProgress(0);
    setPosterMode(movie?.posterUrl ? "url" : "upload");
    reset(movie ? {
      title: movie.title,
      description: movie.description ?? "",
      genre: movie.genre,
      durationMinutes: movie.durationMinutes,
      language: movie.language,
      releaseDate: movie.releaseDate ?? "",
      posterUrl: movie.posterUrl ?? "",
    } : emptyMovie);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (isSubmitting) return;
    replaceSelectedPoster(null);
    setFormOpen(false);
  };

  const selectPoster = (file?: File) => {
    if (!file) return;
    const hasSupportedExtension = /\.(jpe?g|png|webp)$/i.test(file.name);
    const hasSupportedType = !file.type || POSTER_TYPES.has(file.type.toLowerCase());
    if (!hasSupportedExtension || !hasSupportedType) {
      setPosterError("Choose a JPG, JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_POSTER_SIZE) {
      setPosterError("Image files must be 5 MB or smaller.");
      return;
    }
    setPosterError("");
    replaceSelectedPoster(file);
  };

  const removePoster = () => {
    replaceSelectedPoster(null);
    setValue("posterUrl", "", { shouldDirty: true, shouldValidate: true });
    setPosterError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const saveMovie = async (data: MovieFormData) => {
    try {
      setUploadProgress(0);
      if (editing) {
        if (selectedPoster) {
          await movieService.updateWithPoster(editing.id, data, selectedPoster, setUploadProgress);
        } else {
          await movieService.update(editing.id, data);
        }
        toast.success("Movie updated.");
      } else {
        if (selectedPoster) {
          await movieService.createWithPoster(data, selectedPoster, setUploadProgress);
        } else {
          await movieService.create(data);
        }
        toast.success("Movie added.");
      }
      setFormOpen(false);
      replaceSelectedPoster(null);
      await loadMovies();
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, "Movie could not be saved."));
    }
  };

  const deleteMovie = async (movie: Movie) => {
    if (!window.confirm(`Deactivate "${movie.title}"? It will no longer appear in listings, but existing booking history remains.`)) {
      return;
    }
    try {
      await movieService.remove(movie.id);
      toast.success("Movie deactivated.");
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
            <thead className="border-b border-gray-700 text-secondary"><tr><th className="px-4 py-3">Movie</th><th className="px-4 py-3">Genre</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Language</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-800">
              {filteredMovies.map((movie) => (
                <tr key={movie.id}>
                  <td className="px-4 py-3"><div className="flex items-center gap-3">{movie.posterUrl && <img src={getPosterImageUrl(movie.posterUrl)} alt="" className="h-14 w-10 rounded object-cover" />}<span className="font-semibold">{movie.title}</span></div></td>
                  <td className="px-4 py-3 text-secondary">{movie.genre}</td><td className="px-4 py-3 text-secondary">{movie.durationMinutes} min</td><td className="px-4 py-3 text-secondary">{movie.language}</td>
                  <td className="px-4 py-3"><div className="flex gap-2"><button type="button" onClick={() => openForm(movie)} aria-label={`Edit ${movie.title}`} className="rounded-lg border border-gray-700 p-2 hover:text-blue-300"><Edit2 size={16} /></button><button type="button" onClick={() => void deleteMovie(movie)} aria-label={`Delete ${movie.title}`} className="rounded-lg border border-gray-700 p-2 hover:text-red-300"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
              {filteredMovies.length === 0 && <tr><td colSpan={5} className="px-4 py-12 text-center text-secondary">No movies match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {formOpen && (
        <AdminDialog title={editing ? `Edit ${editing.title}` : "Add movie"} onClose={closeForm}>
          <form onSubmit={handleSubmit(saveMovie)} className="space-y-4">
            <FormField label="Title" error={errors.title?.message}><input {...register("title")} className={fieldClass} /></FormField>
            <FormField label="Description" error={errors.description?.message}><textarea {...register("description")} rows={3} className={fieldClass} /></FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Genre" error={errors.genre?.message}><input {...register("genre")} className={fieldClass} /></FormField>
              <FormField label="Language" error={errors.language?.message}><input {...register("language")} className={fieldClass} /></FormField>
              <FormField label="Duration (minutes)" error={errors.durationMinutes?.message}><input type="number" min="1" {...register("durationMinutes", { valueAsNumber: true })} className={fieldClass} /></FormField>
              <FormField label="Release date"><input type="date" {...register("releaseDate")} className={fieldClass} /></FormField>
            </div>
            <section aria-label="Movie poster">
              <div className="mb-3 flex gap-2 border-b border-gray-700">
                <button type="button" onClick={() => setPosterMode("upload")} className={`border-b-2 px-3 py-2 text-sm font-semibold ${posterMode === "upload" ? "border-primary text-white" : "border-transparent text-secondary"}`}>Upload Image</button>
                <button type="button" onClick={() => { setPosterMode("url"); replaceSelectedPoster(null); }} className={`border-b-2 px-3 py-2 text-sm font-semibold ${posterMode === "url" ? "border-primary text-white" : "border-transparent text-secondary"}`}>Image URL</button>
              </div>
              {posterMode === "upload" ? (
                <div
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    selectPoster(event.dataTransfer.files[0]);
                  }}
                  className="rounded-xl border border-dashed border-gray-600 bg-background/60 p-4"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="sr-only"
                    aria-label="Choose movie poster image"
                    onChange={(event) => {
                      selectPoster(event.currentTarget.files?.[0]);
                      event.currentTarget.value = "";
                    }}
                  />
                  <div className="flex flex-col items-center gap-3 py-3 text-center">
                    <ImagePlus className="text-secondary" size={30} />
                    <p className="text-sm text-secondary">Drag and drop an image here, or choose a file (JPG, PNG, WEBP; up to 5 MB).</p>
                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-4 py-2 text-sm hover:border-primary disabled:opacity-60"><Upload size={16} /> Choose image</button>
                  </div>
                  {(previewUrl || posterUrl) && (
                    <div className="mt-4 flex items-center gap-4 border-t border-gray-700 pt-4">
                      <img src={previewUrl ?? getPosterImageUrl(posterUrl)} alt="Movie poster preview" className="h-28 w-20 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{selectedPoster?.name ?? "Current poster"}</p>
                        {selectedPoster && <p className="mt-1 text-xs text-secondary">{(selectedPoster.size / (1024 * 1024)).toFixed(2)} MB</p>}
                        {isSubmitting && selectedPoster && (
                          <div className="mt-3" role="status" aria-live="polite">
                            <div className="mb-1 flex justify-between text-xs text-secondary"><span>Uploading poster...</span><span>{uploadProgress}%</span></div>
                            <div className="h-2 overflow-hidden rounded-full bg-gray-700"><div className="h-full bg-primary transition-all" style={{ width: `${uploadProgress}%` }} /></div>
                          </div>
                        )}
                      </div>
                      <button type="button" onClick={removePoster} disabled={isSubmitting} aria-label="Remove poster image" className="rounded-lg p-2 text-secondary hover:bg-gray-800 hover:text-white disabled:opacity-60"><X size={18} /></button>
                    </div>
                  )}
                  {posterError && <p className="mt-3 text-xs text-red-400" role="alert">{posterError}</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  <FormField label="Poster image URL" error={errors.posterUrl?.message}>
                    <input type="text" {...register("posterUrl")} className={fieldClass} placeholder="https://example.com/poster.jpg" />
                  </FormField>
                  {posterUrl && (
                    <div className="flex items-center gap-4 rounded-lg border border-gray-700 p-3">
                      <img src={getPosterImageUrl(posterUrl)} alt="Movie poster preview" className="h-28 w-20 rounded-lg object-cover" />
                      <div className="flex-1 text-sm text-secondary">Poster preview</div>
                      <button type="button" onClick={removePoster} disabled={isSubmitting} aria-label="Remove poster image" className="rounded-lg p-2 text-secondary hover:bg-gray-800 hover:text-white disabled:opacity-60"><X size={18} /></button>
                    </div>
                  )}
                </div>
              )}
            </section>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={closeForm} disabled={isSubmitting} className="rounded-lg border border-gray-700 px-4 py-2.5 disabled:opacity-60">Cancel</button>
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