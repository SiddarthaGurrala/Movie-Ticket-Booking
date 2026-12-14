import { Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import MoviesPage from "../pages/MoviesPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

export default function AppRoutes() {
  return (
    <Routes>

      <Route path="/" element={<HomePage />} />

      <Route path="/movies" element={<MoviesPage />} />

      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route
          path="/my-bookings"
          element={
            <h1 className="text-3xl text-center py-20">
              My Bookings
            </h1>
          }
        />
      </Route>

      <Route element={<AdminRoute />}>
        <Route
          path="/admin/dashboard"
          element={
            <h1 className="text-3xl text-center py-20">
              Admin Dashboard
            </h1>
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <h1 className="text-center text-3xl py-20">
            Coming Soon
          </h1>
        }
      />

    </Routes>
  );
}