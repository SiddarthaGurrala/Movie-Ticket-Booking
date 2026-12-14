import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({
  label,
  error,
  className = "",
  ...props
}: InputProps) {
  return (
    <label className="block w-full">
      {label && (
        <span className="block mb-2 text-sm font-medium">
          {label}
        </span>
      )}

      <input
        {...props}
        className={`w-full bg-card border border-gray-700
        rounded-lg px-4 py-3 text-white outline-none
        focus:border-primary ${className}`}
      />

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </label>
  );
}