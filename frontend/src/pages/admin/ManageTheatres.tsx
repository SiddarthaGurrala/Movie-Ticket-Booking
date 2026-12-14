import { useCallback, useEffect, useState } from "react";
import { Edit2, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import AdminDialog from "../../components/admin/AdminDialog";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { theatreSchema } from "../../schemas/theatreSchema";
import type { TheatreFormData } from "../../schemas/theatreSchema";
import { theatreService } from "../../services/theatreService";
import type { Theatre } from "../../types/theatre";
import { getErrorMessage } from "../../utils/getErrorMessage";

const emptyTheatre: TheatreFormData = { name: "", location: "" };
const fieldClass = "w-full rounded-lg border border-gray-700 bg-background px-3 py-2.5 text-white outline-none focus:border-primary";

export default function ManageTheatres() {
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [editing, setEditing] = useState<Theatre | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TheatreFormData>({
    resolver: zodResolver(theatreSchema),
    defaultValues: emptyTheatre,
  });

  const loadTheatres = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTheatres(await theatreService.list());
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Theatres could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    theatreService.list()
      .then((items) => {
        if (active) setTheatres(items);
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Theatres could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openForm = (theatre?: Theatre) => {
    setEditing(theatre ?? null);
    reset(theatre ?? emptyTheatre);
    setFormOpen(true);
  };

  const saveTheatre = async (data: TheatreFormData) => {
    try {
      if (editing) {
        await theatreService.update(editing.id, data);
        toast.success("Theatre updated.");
      } else {
        await theatreService.create(data);
        toast.success("Theatre added.");
      }
      setFormOpen(false);
      await loadTheatres();
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, "Theatre could not be saved."));
    }
  };

  const deleteTheatre = async (theatre: Theatre) => {
    if (!window.confirm(`Delete "${theatre.name}"? This cannot be undone.`)) {
      return;
    }
    try {
      await theatreService.remove(theatre.id);
      toast.success("Theatre deleted.");
      await loadTheatres();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Theatre could not be deleted."));
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold">Manage Theatres</h1>
      <p className="mt-2 text-secondary">Maintain cinema locations available for booking.</p>
      <div className="mt-7"><AdminNavigation /></div>
      <div className="mb-5 flex justify-end">
        <button type="button" onClick={() => openForm()} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold hover:bg-red-700"><Plus size={18} /> Add theatre</button>
      </div>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading theatres...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-6 text-center"><p>{error}</p><button type="button" onClick={() => void loadTheatres()} className="mt-3 rounded-lg bg-primary px-4 py-2">Try again</button></div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-card">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-gray-700 text-secondary"><tr><th className="px-4 py-3">Theatre</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-800">
              {theatres.map((theatre) => (
                <tr key={theatre.id}>
                  <td className="px-4 py-4 font-semibold">{theatre.name}</td><td className="px-4 py-4 text-secondary">{theatre.location}</td>
                  <td className="px-4 py-4"><div className="flex gap-2"><button type="button" onClick={() => openForm(theatre)} aria-label={`Edit ${theatre.name}`} className="rounded-lg border border-gray-700 p-2 hover:text-blue-300"><Edit2 size={16} /></button><button type="button" onClick={() => void deleteTheatre(theatre)} aria-label={`Delete ${theatre.name}`} className="rounded-lg border border-gray-700 p-2 hover:text-red-300"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
              {theatres.length === 0 && <tr><td colSpan={3} className="px-4 py-12 text-center text-secondary">No theatres found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {formOpen && (
        <AdminDialog title={editing ? `Edit ${editing.name}` : "Add theatre"} onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSubmit(saveTheatre)} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium">Theatre name
              <input {...register("name")} className={fieldClass} />
              {errors.name?.message && <span className="block text-xs text-red-400">{errors.name.message}</span>}
            </label>
            <label className="block space-y-1.5 text-sm font-medium">Location
              <input {...register("location")} className={fieldClass} />
              {errors.location?.message && <span className="block text-xs text-red-400">{errors.location.message}</span>}
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-700 px-4 py-2.5">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary px-5 py-2.5 font-semibold disabled:opacity-60">{isSubmitting ? "Saving..." : editing ? "Save changes" : "Add theatre"}</button>
            </div>
          </form>
        </AdminDialog>
      )}
    </main>
  );
}