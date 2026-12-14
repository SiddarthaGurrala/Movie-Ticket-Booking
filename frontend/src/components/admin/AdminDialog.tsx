import type { ReactNode } from "react";
import { X } from "lucide-react";

interface AdminDialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function AdminDialog({ title, onClose, children }: AdminDialogProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/75 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
        className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-700 bg-card p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="admin-dialog-title" className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-secondary hover:bg-gray-800 hover:text-white">
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
