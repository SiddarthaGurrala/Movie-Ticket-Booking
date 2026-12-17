import { Armchair } from "lucide-react";
import type { ShowSeat } from "../../types/booking";

interface SeatLayoutProps {
  seats: ShowSeat[];
  selectedSeatIds: number[];
  onToggleSeat: (seat: ShowSeat) => void;
}

export default function SeatLayout({
  seats,
  selectedSeatIds,
  onToggleSeat,
}: SeatLayoutProps) {
  const rows = new Map<string, ShowSeat[]>();
  for (const seat of [...seats].sort((first, second) =>
    first.seatNumber.localeCompare(second.seatNumber, undefined, { numeric: true }),
  )) {
    const row = /^([A-Za-z]+)/.exec(seat.seatNumber)?.[1]?.toUpperCase() ?? "Seats";
    rows.set(row, [...(rows.get(row) ?? []), seat]);
  }

  return (
    <section
      className="rounded-2xl border border-gray-800 bg-card p-4 sm:p-7"
      aria-label="Cinema seat selection"
    >
      <div className="mx-auto mb-8 max-w-2xl">
        <div className="h-1.5 rounded-full bg-gradient-to-r from-transparent via-gray-300 to-transparent shadow-[0_8px_24px_rgba(255,255,255,0.18)]" />
        <p className="mt-3 text-center text-xs font-semibold tracking-[0.3em] text-secondary">
          SCREEN
        </p>
      </div>

      {seats.length === 0 ? (
        <p className="py-12 text-center text-secondary">Seat availability is not configured for this show.</p>
      ) : (
        <div className="space-y-3 overflow-x-auto pb-2">
          {[...rows.entries()].map(([row, rowSeats]) => (
            <div className="mx-auto flex min-w-fit items-center justify-center gap-1.5 sm:gap-2" key={row}>
              <span className="w-5 text-center text-xs font-bold text-secondary">{row}</span>
              {rowSeats.map((seat) => {
              const booked = seat.status !== "AVAILABLE";
              const selected = selectedSeatIds.includes(seat.id);
              return (
                <button
                  type="button"
                  key={seat.id}
                  disabled={booked}
                  onClick={() => onToggleSeat(seat)}
                  aria-label={`${seat.seatNumber}${booked ? ", booked" : selected ? ", selected" : ", available"}`}
                  aria-pressed={selected}
                  title={booked ? `${seat.seatNumber} is booked` : `Seat ${seat.seatNumber}`}
                  className={`flex h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-t-lg rounded-b-sm border px-1 text-[10px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed ${
                    booked
                      ? "border-[#6B7280] bg-[#6B7280] text-gray-200"
                      : selected
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : "border-[#22C55E] bg-[#22C55E] text-gray-950 hover:bg-[#16A34A]"
                  }`}
                >
                  <Armchair size={14} aria-hidden="true" />
                  <span>{seat.seatNumber}</span>
                </button>
              );
            })}
              <span className="w-5 text-center text-xs font-bold text-secondary">{row}</span>
          </div>
          ))}
        </div>
      )}

      <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-3 border-t border-gray-700 pt-5 text-sm text-secondary">
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-[#22C55E]" />Available</span>
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-[#2563EB]" />Selected</span>
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-[#6B7280]" />Booked</span>
      </div>
    </section>
  );
}