import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import AdminDialog from "../../components/admin/AdminDialog";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { screenService } from "../../services/screenService";
import { theatreService } from "../../services/theatreService";
import type { Screen } from "../../types/booking";
import type { Theatre } from "../../types/theatre";
import { getErrorMessage } from "../../utils/getErrorMessage";

const screenSchema = z.object({
  name: z.string().trim().min(1, "Enter a screen name").max(255),
  theatreId: z.coerce.number().int().positive("Select a theatre"),
});
type ScreenForm = z.input<typeof screenSchema>;
type ScreenFormData = z.output<typeof screenSchema>;
const fieldClass = "w-full rounded-lg border border-gray-700 bg-background px-3 py-2.5 text-white outline-none focus:border-primary";

export default function ManageScreens() {
  const [screens, setScreens] = useState<Screen[]>([]);
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<ScreenForm, unknown, ScreenFormData>({
      resolver: zodResolver(screenSchema),
      defaultValues: { name: "", theatreId: 0 },
    });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [loadedScreens, loadedTheatres] = await Promise.all([
        screenService.list(),
        theatreService.list(),
      ]);
      setScreens(loadedScreens);
      setTheatres(loadedTheatres);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Screens could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([screenService.list(), theatreService.list()])
      .then(([loadedScreens, loadedTheatres]) => {
        if (active) {
          setScreens(loadedScreens);
          setTheatres(loadedTheatres);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Screens could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openForm = () => {
    reset({ name: "", theatreId: theatres[0]?.id ?? 0 });
    setFormOpen(true);
  };

  const createScreen = async (data: ScreenFormData) => {
    try {
      await screenService.create(data);
      toast.success("Screen created.");
      setFormOpen(false);
      await loadData();
    } catch (createError) {
      toast.error(getErrorMessage(createError, "Screen could not be created."));
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold">Manage Screens</h1>
      <p className="mt-2 text-secondary">Create screens under theatres. Existing screens cannot be edited or deleted by this API.</p>
      <div className="mt-7"><AdminNavigation /></div>
      <div className="mb-5 flex justify-end">
        <button type="button" onClick={openForm} disabled={!theatres.length} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold hover:bg-red-700 disabled:opacity-50"><Plus size={18} /> Add screen</button>
      </div>
      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading screens...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-6 text-center"><p>{error}</p><button type="button" onClick={() => void loadData()} className="mt-3 rounded-lg bg-primary px-4 py-2">Try again</button></div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-card">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead className="border-b border-gray-700 text-secondary"><tr><th className="px-4 py-3">Screen</th><th className="px-4 py-3">Theatre</th><th className="px-4 py-3">Screen ID</th></tr></thead>
            <tbody className="divide-y divide-gray-800">
              {screens.map((screen) => <tr key={screen.id}><td className="px-4 py-4 font-semibold">{screen.name}</td><td className="px-4 py-4 text-secondary">{screen.theatreName}</td><td className="px-4 py-4 text-secondary">{screen.id}</td></tr>)}
              {!screens.length && <tr><td colSpan={3} className="px-4 py-12 text-center text-secondary">No screens configured yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {!loading && !error && !theatres.length && <p className="mt-4 text-sm text-secondary">Create a theatre before adding a screen.</p>}

      {formOpen && (
        <AdminDialog title="Add screen" onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSubmit(createScreen)} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium">Theatre
              <select {...register("theatreId", { valueAsNumber: true })} className={fieldClass}><option value={0}>Select a theatre</option>{theatres.map((theatre) => <option key={theatre.id} value={theatre.id}>{theatre.name} — {theatre.city}</option>)}</select>
              {errors.theatreId?.message && <span className="block text-xs text-red-400">{errors.theatreId.message}</span>}
            </label>
            <label className="block space-y-1.5 text-sm font-medium">Screen name
              <input {...register("name")} maxLength={255} className={fieldClass} />
              {errors.name?.message && <span className="block text-xs text-red-400">{errors.name.message}</span>}
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-700 px-4 py-2.5">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary px-5 py-2.5 font-semibold disabled:opacity-60">{isSubmitting ? "Saving..." : "Create screen"}</button>
            </div>
          </form>
        </AdminDialog>
      )}
    </main>
  );
}
