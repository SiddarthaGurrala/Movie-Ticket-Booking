import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute() {
  const { isAuthenticated, isReady, user } = useAuth();
  const location = useLocation();

  if (!isReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-secondary">
        Checking your session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate
      to="/login"
      replace
      state={{ from: `${location.pathname}${location.search}${location.hash}` }}
    />;
  }

  return user?.role === "CUSTOMER"
    ? <Outlet />
    : <Navigate to="/admin/dashboard" replace />;
}