import { Ticket, Menu, X, LogOut, UserCircle } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const links = [
    { name: "Home", path: "/" },
    { name: "Movies", path: "/movies" },
    ...(isAuthenticated && user?.role === "CUSTOMER"
      ? [{ name: "My Bookings", path: "/my-bookings" }]
      : []),
    ...(isAuthenticated && user?.role === "ADMIN"
      ? [{ name: "Admin", path: "/admin/dashboard" }]
      : []),
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/95
      backdrop-blur border-b border-gray-800">

      <div className="max-w-7xl mx-auto px-6 h-18
        flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2
          text-primary text-2xl font-bold">
          <Ticket size={30} />
          CineBook
        </Link>

        <div className="hidden md:flex items-center gap-8">

          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive
                  ? "text-primary font-semibold"
                  : "text-gray-300 hover:text-white"
              }
            >
              {link.name}
            </NavLink>
          ))}

        </div>

        <div className="hidden md:flex items-center gap-4">

          {isAuthenticated ? (
            <>
              <span className="flex items-center gap-2">
                <UserCircle size={22} />
                {user?.name}
              </span>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2
                bg-primary px-4 py-2 rounded-lg"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-primary px-5 py-2
              rounded-lg font-semibold"
            >
              Sign In
            </Link>
          )}

        </div>

        <button
          className="md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>

      </div>

      {open && (
        <div className="md:hidden px-6 pb-5 flex flex-col gap-4">

          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setOpen(false)}
            >
              {link.name}
            </Link>
          ))}

          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="text-primary text-left"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="text-primary"
            >
              Sign In
            </Link>
          )}

        </div>
      )}

    </nav>
  );
}