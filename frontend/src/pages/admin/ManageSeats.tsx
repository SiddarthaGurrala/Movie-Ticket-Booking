import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { z } from "zod";
import toast from "react-hot-toast";
import AdminDialog from "../../components/admin/AdminDialog";
import AdminNavigation from "../../components/admin/AdminNavigation";
import { screenService } from "../../services/screenService";
import { seatService } from "../../services/seatService";
import type { PhysicalSeat, Screen } from "../../types/booking";
import { getErrorMessage } from "../../utils/getErrorMessage";

const seatSchema = z.object({
  seatNumber: z.string().trim().min(1, "Enter a seat number").max(255),
});
const fieldClass = "w-full rounded-lg border border-gray-700 bg-background px-3 py-2.5 text-white outline-none focus:border-primary";

export default function ManageSeats() {
  const [screens, setScreens] = useState<Screen[]>([]);
  const [seats, setSeats] = useState<PhysicalSeat[]>([]);
  const [selectedScreenId, setSelectedScreenId] = useState<number | "">("");
  const [seatNumber, setSeatNumber] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadScreens = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const items = await screenService.list();
      setScreens(items);
      setSelectedScreenId((current) => current || items[0]?.id || "");
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Screens could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    screenService.list()
      .then((items) => {
        if (active) {
          setScreens(items);
          setSelectedScreenId((current) => current || items[0]?.id || "");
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

  useEffect(() => {
    if (!selectedScreenId) {
      return;
    }
    let active = true;
    seatService.listForScreen(selectedScreenId)
      .then((items) => {
        if (active) setSeats(items);
      })
      .catch((loadError: unknown) => {
        if (active) setFormError(getErrorMessage(loadError, "Seats could not be loaded."));
      })
      .finally(() => {
        if (active) setSeatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedScreenId]);

  const createSeat = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = seatSchema.safeParse({ seatNumber });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Enter a valid seat number.");
      return;
    }
    if (!selectedScreenId) {
      setFormError("Select a screen.");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      await seatService.create({ ...parsed.data, screenId: selectedScreenId });
      toast.success("Seat added.");
      setSeatNumber("");
      setFormOpen(false);
      setSeats(await seatService.listForScreen(selectedScreenId));
    } catch (createError) {
      setFormError(getErrorMessage(createError, "Seat could not be added."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold">Manage Seats</h1>
      <p className="mt-2 text-secondary">Add physical seats before scheduling shows. The backend locks the layout once a screen has shows.</p>
      <div className="mt-7"><AdminNavigation /></div>
      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading screens...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-card p-6 text-center"><p>{error}</p><button type="button" onClick={() => void loadScreens()} className="mt-3 rounded-lg bg-primary px-4 py-2">Try again</button></div>
      ) : screens.length === 0 ? (
        <p className="rounded-xl bg-card p-8 text-center text-secondary">Create a screen before adding seats.</p>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <label className="block min-w-64 space-y-1.5 text-sm font-medium">Screen
              <select value={selectedScreenId} onChange={(event) => { setSeats([]); setSeatsLoading(true); setFormError(""); setSelectedScreenId(Number(event.target.value)); }} className={fieldClass}>
                {screens.map((screen) => <option key={screen.id} value={screen.id}>{screen.theatreName} — {screen.name}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => { setFormError(""); setSeatNumber(""); setFormOpen(true); }} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold hover:bg-red-700"><Plus size={18} /> Add seat</button>
          </div>
          {formError && !formOpen && <p role="alert" className="mb-4 text-sm text-red-300">{formError}</p>}
          {seatsLoading ? (
            <div className="flex min-h-40 items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading seats...</div>
          ) : (
            <div className="rounded-xl border border-gray-800 bg-card p-5">
              <h2 className="font-semibold">{seats.length} configured seat{seats.length === 1 ? "" : "s"}</h2>
              {seats.length ? (
                <div className="mt-4 flex flex-wrap gap-2">{seats.map((seat) => <span key={seat.seatId} className="rounded-lg border border-gray-700 px-3 py-2 text-sm">{seat.seatNumber}</span>)}</div>
              ) : (
                <p className="mt-3 text-sm text-secondary">No seats configured for this screen.</p>
              )}
            </div>
          )}
        </>
      )}
      {formOpen && selectedScreenId !== "" && (
        <AdminDialog title="Add physical seat" onClose={() => setFormOpen(false)}>
          <form onSubmit={createSeat} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium">Seat number
              <input value={seatNumber} onChange={(event) => setSeatNumber(event.target.value)} maxLength={255} className={fieldClass} placeholder="e.g. A1" />
            </label>
            {formError && <p role="alert" className="text-sm text-red-300">{formError}</p>}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-700 px-4 py-2.5">Cancel</button>
              <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-5 py-2.5 font-semibold disabled:opacity-60">{submitting ? "Saving..." : "Add seat"}</button>
            </div>
          </form>
        </AdminDialog>
      )}
    </main>
  );
}
