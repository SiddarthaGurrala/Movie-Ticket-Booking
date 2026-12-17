import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import BookingSummary from "../components/booking/BookingSummary";
import SeatLayout from "../components/booking/SeatLayout";
import { bookingService } from "../services/bookingService";
import { movieService } from "../services/movieService";
import { seatService } from "../services/seatService";
import { showService } from "../services/showService";
import { theatreService } from "../services/theatreService";
import type { ShowSeat } from "../types/booking";
import type { Movie } from "../types/movie";
import type { Show } from "../types/show";
import type { Theatre } from "../types/theatre";
import { getErrorMessage } from "../utils/getErrorMessage";

interface SeatRouteState {
  movie?: Movie;
  theatre?: Theatre;
}

interface ResolvedShow {
  movie: Movie;
  theatre: Theatre;
  show: Show;
}

export default function SeatSelectionPage() {
  const { showId: rawShowId } = useParams();
  const showId = Number(rawShowId);
  const validShowId = Number.isInteger(showId) && showId > 0;
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as SeatRouteState | null;
  const [details, setDetails] = useState<ResolvedShow | null>(null);
  const [seats, setSeats] = useState<ShowSeat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<ShowSeat[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadShow() {
      if (!validShowId) {
        setError("This show link is invalid.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const show = await showService.getById(showId);
        const [movie, theatre, availableSeats] = await Promise.all([
          routeState?.movie?.id === show.movieId
            ? routeState.movie
            : movieService.getById(show.movieId),
          routeState?.theatre?.id === show.theatreId
            ? routeState.theatre
            : theatreService.getById(show.theatreId),
          seatService.listForShow(show.id),
        ]);
        if (active) {
          setDetails({ movie, theatre, show });
          setSeats(availableSeats);
          setSelectedSeats([]);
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
  }, [routeState?.movie, routeState?.theatre, showId, validShowId]);

  const handleToggleSeat = (seat: ShowSeat) => {
    if (seat.status !== "AVAILABLE") {
      return;
    }
    setSelectedSeats((current) =>
      current.some((selected) => selected.id === seat.id)
        ? current.filter((selected) => selected.id !== seat.id)
        : [...current, seat].sort((first, second) =>
          first.seatNumber.localeCompare(second.seatNumber, undefined, { numeric: true }),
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
        {
          showId: details.show.id,
          seatIds: selectedSeats.map((seat) => seat.id),
        },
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
      <h1 className="mb-2 text-3xl font-bold">Choose your seats</h1>
      <p className="mb-7 text-secondary">Select available seats on the interactive cinema map.</p>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <SeatLayout
          seats={seats}
          selectedSeatIds={selectedSeats.map((seat) => seat.id)}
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
