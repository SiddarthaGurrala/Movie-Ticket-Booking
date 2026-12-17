import { NavLink } from "react-router-dom";

const links = [
  { label: "Overview", to: "/admin/dashboard" },
  { label: "Movies", to: "/admin/movies" },
  { label: "Theatres", to: "/admin/theatres" },
  { label: "Screens", to: "/admin/screens" },
  { label: "Seats", to: "/admin/seats" },
  { label: "Shows", to: "/admin/shows" },
  { label: "Bookings", to: "/admin/bookings" },
];

export default function AdminNavigation() {
  return (
    <nav aria-label="Admin navigation" className="mb-8 flex gap-2 overflow-x-auto border-b border-gray-800 pb-3">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) => `whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
            isActive ? "bg-primary text-white" : "text-secondary hover:bg-card hover:text-white"
          }`}
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
