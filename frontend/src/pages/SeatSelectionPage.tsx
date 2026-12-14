import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import BookingSummary from "../components/booking/BookingSummary";
import SeatLayout from "../components/booking/SeatLayout";
import { isDemoMode } from "../config/appConfig";
import { getInitialDemoBookedSeats } from "../data/demoShows";
import { bookingService } from "../services/bookingService";
import { movieService } from "../services/movieService";
import { showService } from "../services/showService";
import { theatreService } from "../services/theatreService";
import type { Movie } from "../types/movie";
import type { Show } from "../types/show";
import type { Theatre } from "../types/theatre";
import { getErrorMessage } from "../utils/getErrorMessage";

interface SeatRouteState {
  movie?: Movie;
  theatre?: Theatre;
  show?: Show;
}

interface ResolvedShow {
  movie: Movie;
  theatre: Theatre;
  show: Show;
}

export default function SeatSelectionPage() {
  const { showId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as SeatRouteState | null;
  const [details, setDetails] = useState<ResolvedShow | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadShow() {
      if (!showId) {
        setError("This show link is invalid.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const show = await showService.getById(showId);
        const [movie, theatre] = await Promise.all([
          routeState?.movie?.id === show.movieId
            ? routeState.movie
            : movieService.getById(show.movieId),
          routeState?.theatre?.id === show.theatreId
            ? routeState.theatre
            : theatreService.getById(show.theatreId),
        ]);
        if (active) {
          setDetails({ movie, theatre, show });
        }
      } catch (loadError) {
        if (active) {
          setError(getErrorMessage(loadError, "We couldn't load this show."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    void loadShow();
    return () => {
      active = false;
    };
  }, [routeState?.movie, routeState?.theatre, showId]);

  const bookedSeats = useMemo(() => {
    if (!details) {
      return [];
    }
    if (details.show.bookedSeats?.length) {
      return details.show.bookedSeats;
    }
    return isDemoMode && showId ? getInitialDemoBookedSeats(showId) : [];
  }, [details, showId]);

  const handleToggleSeat = (seat: string) => {
    if (bookedSeats.includes(seat)) {
      return;
    }
    setSelectedSeats((current) =>
      current.includes(seat)
        ? current.filter((selected) => selected !== seat)
        : [...current, seat].sort((first, second) =>
          first.localeCompare(second, undefined, { numeric: true }),
        ),
    );
  };

  const handleBooking = async () => {
    if (!details || !selectedSeats.length || submitting) {
      if (!selectedSeats.length) {
        toast.error("Choose at least one seat to continue.");
      }
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookingService.create(
        { showId: details.show.id, seats: selectedSeats },
        details,
      );
      navigate("/booking-confirmation", { state: { booking }, replace: true });
    } catch (bookingError) {
      toast.error(getErrorMessage(bookingError, "Booking could not be completed."));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center gap-3 text-secondary">
        <LoaderCircle className="animate-spin" /> Loading show details...
      </main>
    );
  }

  if (error || !details) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold">Show unavailable</h1>
        <p className="mt-3 text-secondary">{error || "This show could not be found."}</p>
        <Link to="/movies" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 font-semibold">
          Browse movies
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <Link to={`/movies/${details.movie.id}/shows`} className="mb-6 inline-flex items-center gap-2 text-secondary hover:text-white">
        <ArrowLeft size={18} /> Change show
      </Link>
      {isDemoMode && (
        <p className="mb-5 rounded-lg border border-amber-700/60 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Demo mode: seat availability and booking are simulated and do not reserve real seats.
        </p>
      )}
      <h1 className="mb-2 text-3xl font-bold">Choose your seats</h1>
      <p className="mb-7 text-secondary">Select seats on the interactive cinema map.</p>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <SeatLayout
          selectedSeats={selectedSeats}
          bookedSeats={bookedSeats}
          onToggleSeat={handleToggleSeat}
        />
        <BookingSummary
          movie={details.movie}
          theatre={details.theatre}
          show={details.show}
          selectedSeats={selectedSeats}
          onContinue={handleBooking}
          isSubmitting={submitting}
        />
      </div>
    </main>
  );
}