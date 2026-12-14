import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export default function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`px-5 py-2.5 rounded-lg font-semibold
      transition disabled:opacity-50
      ${
        variant === "primary"
          ? "bg-primary hover:bg-red-700 text-white"
          : "bg-card hover:bg-gray-700 text-white border border-gray-700"
      } ${className}`}
    >
      {children}
    </button>
  );
}