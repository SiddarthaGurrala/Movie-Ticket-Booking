import { useEffect, useState } from "react";
import { ArrowRight, Play, Film, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import MovieList from "../components/movie/MovieList";
import { movieService } from "../services/movieService";
import type { Movie } from "../types/movie";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function HomePage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    movieService.list()
      .then((items) => {
        if (active) setMovies(items);
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, "Movies could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main>

      {/* Hero Section */}

      <section
        className="relative min-h-[550px] flex items-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #0F1014 10%, rgba(15,16,20,0.75) 50%, rgba(15,16,20,0.2)), url('https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >

        <div className="max-w-7xl w-full mx-auto px-6 py-20">

          <span className="inline-flex items-center gap-2
            bg-red-600/20 text-red-400 px-4 py-2
            rounded-full text-sm font-semibold">

            <Film size={16} />
            THE ULTIMATE CINEMA EXPERIENCE

          </span>

          <h1 className="text-5xl md:text-7xl font-bold
            mt-6 leading-tight max-w-3xl">

            Your Movie.
            <br />

            Your Seat.
            <br />

            <span className="text-primary">
              Your Experience.
            </span>

          </h1>

          <p className="text-gray-300 text-lg mt-6 max-w-xl">
            Discover the latest movies, choose your favourite
            theatre and book your perfect seats in seconds.
          </p>

          <Link
            to="/movies"
            className="inline-flex items-center gap-3
            bg-primary hover:bg-red-700 px-7 py-4
            rounded-lg font-bold mt-8 transition"
          >
            <Play size={20} />
            Explore Movies
            <ArrowRight size={20} />
          </Link>

        </div>
      </section>

      {/* Now Showing */}

      <section className="max-w-7xl mx-auto px-6 py-14">

        <div className="flex items-center justify-between
          mb-8 flex-wrap gap-4">

          <div>
            <p className="text-primary font-semibold text-sm">
              IN THEATRES
            </p>

            <h2 className="text-3xl font-bold mt-2">
              Now Showing
            </h2>
          </div>

          <Link
            to="/movies"
            className="flex items-center gap-2
            text-primary font-semibold"
          >
            View All Movies
            <ArrowRight size={18} />
          </Link>

        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-secondary"><LoaderCircle className="animate-spin" /> Loading movies...</div>
        ) : error ? (
          <p role="alert" className="rounded-xl border border-red-900 bg-card p-6 text-center text-secondary">{error}</p>
        ) : movies.length === 0 ? (
          <p className="rounded-xl border border-gray-800 bg-card p-8 text-center text-secondary">
            No movies are currently showing. Please check back soon.
          </p>
        ) : (
          <MovieList movies={movies} />
        )}

      </section>

    </main>
  );
}