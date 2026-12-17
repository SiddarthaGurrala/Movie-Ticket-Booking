import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

const HomePage = lazy(() => import("../pages/HomePage"));
const MoviesPage = lazy(() => import("../pages/MoviesPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const MovieDetailsPage = lazy(() => import("../pages/MovieDetailsPage"));
const ShowSelectionPage = lazy(() => import("../pages/ShowSelectionPage"));
const SeatSelectionPage = lazy(() => import("../pages/SeatSelectionPage"));
const BookingConfirmationPage = lazy(() => import("../pages/BookingConfirmationPage"));
const MyBookingsPage = lazy(() => import("../pages/MyBookingsPage"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const ManageMovies = lazy(() => import("../pages/admin/ManageMovies"));
const ManageTheatres = lazy(() => import("../pages/admin/ManageTheatres"));
const ManageShows = lazy(() => import("../pages/admin/ManageShows"));
const ManageScreens = lazy(() => import("../pages/admin/ManageScreens"));
const ManageSeats = lazy(() => import("../pages/admin/ManageSeats"));
const ManageBookings = lazy(() => import("../pages/admin/ManageBookings"));

export default function AppRoutes() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center text-secondary">
        Loading CineBook...
      </div>
    }>
      <Routes>

      <Route path="/" element={<HomePage />} />

      <Route path="/movies" element={<MoviesPage />} />

      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />

      <Route path="/movies/:id" element={<MovieDetailsPage />} />
      <Route path="/movies/:id/shows" element={<ShowSelectionPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/shows/:showId/seats" element={<SeatSelectionPage />} />
        <Route path="/booking-confirmation" element={<BookingConfirmationPage />} />
        <Route path="/my-bookings" element={<MyBookingsPage />} />
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/movies" element={<ManageMovies />} />
        <Route path="/admin/theatres" element={<ManageTheatres />} />
        <Route path="/admin/screens" element={<ManageScreens />} />
        <Route path="/admin/seats" element={<ManageSeats />} />
        <Route path="/admin/shows" element={<ManageShows />} />
        <Route path="/admin/bookings" element={<ManageBookings />} />
      </Route>

      <Route
        path="*"
        element={
          <h1 className="text-center text-3xl py-20">
            Page not found
          </h1>
        }
      />

      </Routes>
    </Suspense>
  );
}