import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, Globe, LoaderCircle, Star, Ticket } from "lucide-react";
import { movieService } from "../services/movieService";
import type { Movie } from "../types/movie";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function MovieDetailsPage() {
  const { id } = useParams();
  const movieId = Number(id);
  const validId = Boolean(id) && Number.isInteger(movieId) && movieId > 0;
  const [result, setResult] = useState<{
    id: number;
    movie: Movie | null;
    error: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (!validId) {
      return () => {
        active = false;
      };
    }
    movieService.getById(movieId)
      .then((item) => {
        if (active) setResult({ id: movieId, movie: item, error: "" });
      })
      .catch((loadError: unknown) => {
        if (active) {
          setResult({
            id: movieId,
            movie: null,
            error: getErrorMessage(loadError, "Movie details could not be loaded."),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [movieId, validId]);

  if (!validId) {
    return (
      <div className="text-center py-24">
        <h1 className="text-3xl font-bold">Movie not found</h1>
        <Link to="/movies" className="text-primary">Back to Movies</Link>
      </div>
    );
  }

  const movie = result?.id === movieId ? result.movie : null;
  const error = result?.id === movieId ? result.error : "";
  if (!result || result.id !== movieId) {
    return <div className="flex min-h-[60vh] items-center justify-center gap-3 text-secondary"><LoaderCircle className="animate-spin" /> Loading movie...</div>;
  }

  if (!movie || error) {
    return (
      <div className="text-center py-24">
        <h1 className="text-3xl font-bold">{error ? "Movie unavailable" : "Movie not found"}</h1>
        {error && <p className="mt-3 text-secondary">{error}</p>}
        <Link to="/movies" className="text-primary">
          Back to Movies
        </Link>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">

      <Link
        to="/movies"
        className="flex items-center gap-2 text-secondary mb-8"
      >
        <ArrowLeft size={20} />
        Back to Movies
      </Link>

      <div className="grid md:grid-cols-[300px_1fr] gap-10">

        <img
          src={movie.posterUrl}
          alt={movie.title}
          className="w-full rounded-2xl shadow-xl"
        />

        <div className="flex flex-col justify-center">

          <span className="text-primary font-semibold">
            NOW SHOWING
          </span>

          <h1 className="text-5xl font-bold mt-4">
            {movie.title}
          </h1>

          <div className="flex flex-wrap gap-6 mt-6">

            <span className="flex items-center gap-2">
              <Star className="text-yellow-400 fill-yellow-400" />
              {movie.rating}/10
            </span>

            <span className="flex items-center gap-2">
              <Clock size={20} />
              {movie.duration} mins
            </span>

            <span className="flex items-center gap-2">
              <Globe size={20} />
              {movie.language}
            </span>

          </div>

          <div className="mt-6">
            <span className="bg-card px-4 py-2 rounded-full">
              {movie.genre}
            </span>
          </div>

          <h2 className="text-2xl font-bold mt-8">
            About the Movie
          </h2>

          <p className="text-secondary text-lg mt-4 leading-relaxed">
            {movie.description}
          </p>

          <Link
            to={`/movies/${movie.id}/shows`}
            className="flex items-center justify-center gap-3
            bg-primary hover:bg-red-700 rounded-lg
            px-8 py-4 mt-8 font-bold w-fit"
          >
            <Ticket size={22} />
            Book Tickets
          </Link>

        </div>
      </div>
    </main>
  );
}