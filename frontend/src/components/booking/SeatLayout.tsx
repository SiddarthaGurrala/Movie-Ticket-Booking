import { Armchair } from "lucide-react";

interface SeatLayoutProps {
  selectedSeats: string[];
  bookedSeats: string[];
  onToggleSeat: (seat: string) => void;
}

const rows = "ABCDEFGH".split("");
const seatsPerRow = 12;

export default function SeatLayout({
  selectedSeats,
  bookedSeats,
  onToggleSeat,
}: SeatLayoutProps) {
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

      <div className="space-y-3 overflow-x-auto pb-2">
        {rows.map((row) => (
          <div className="mx-auto flex min-w-[410px] items-center justify-center gap-1.5 sm:gap-2" key={row}>
            <span className="w-5 text-center text-xs font-bold text-secondary">{row}</span>
            {Array.from({ length: seatsPerRow }, (_, index) => {
              const seat = `${row}${index + 1}`;
              const booked = bookedSeats.includes(seat);
              const selected = selectedSeats.includes(seat);
              return (
                <button
                  type="button"
                  key={seat}
                  disabled={booked}
                  onClick={() => onToggleSeat(seat)}
                  aria-label={`${seat}${booked ? ", booked" : selected ? ", selected" : ", available"}`}
                  aria-pressed={selected}
                  title={booked ? `${seat} is booked` : `Seat ${seat}`}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-t-lg rounded-b-sm border text-[10px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed ${
                    index === 6 ? "ml-4 sm:ml-8" : ""
                  } ${
                    booked
                      ? "border-[#6B7280] bg-[#6B7280] text-gray-200"
                      : selected
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : "border-[#22C55E] bg-[#22C55E] text-gray-950 hover:bg-[#16A34A]"
                  }`}
                >
                  <Armchair size={14} aria-hidden="true" />
                </button>
              );
            })}
            <span className="w-5 text-center text-xs font-bold text-secondary">{row}</span>
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-3 border-t border-gray-700 pt-5 text-sm text-secondary">
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-[#22C55E]" />Available</span>
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-[#2563EB]" />Selected</span>
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-[#6B7280]" />Booked</span>
      </div>
    </section>
  );
}