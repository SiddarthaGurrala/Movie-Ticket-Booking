import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import MovieList from "../components/movie/MovieList";
import { movieService } from "../services/movieService";
import type { Movie } from "../types/movie";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function MoviesPage() {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const genres = ["All", "Action", "Sci-Fi", "Drama"];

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

  const filteredMovies = useMemo(() => movies.filter((movie) => {
    const matchesSearch = movie.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesGenre =
      genre === "All" || movie.genre.includes(genre);

    return matchesSearch && matchesGenre;
  }), [genre, movies, search]);

  return (
    <main className="max-w-7xl mx-auto px-6 py-12 w-full">

      <h1 className="text-4xl font-bold">
        Explore Movies
      </h1>

      <p className="text-secondary mt-3">
        Discover your next cinema experience.
      </p>

      <div className="relative mt-8 max-w-lg">

        <Search
          size={20}
          className="absolute left-4 top-4 text-secondary"
        />

        <input
          type="text"
          placeholder="Search movies..."
          aria-label="Search movies"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-card border border-gray-700
          rounded-lg py-3.5 pl-12 pr-4 outline-none
          focus:border-primary"
        />

      </div>

      <div className="flex gap-3 flex-wrap my-8">

        {genres.map((item) => (
          <button
            key={item}
            onClick={() => setGenre(item)}
            className={`px-5 py-2 rounded-full transition ${
              genre === item
                ? "bg-primary text-white"
                : "bg-card text-secondary hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}

      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-secondary"><LoaderCircle className="animate-spin" /> Loading movies...</div>
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-900 bg-card p-6 text-center">
          <p>{error}</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-lg bg-primary px-4 py-2 font-semibold">Try again</button>
        </div>
      ) : (
        <>
          <p className="mb-6 text-secondary">{filteredMovies.length} movies found</p>
          <MovieList movies={filteredMovies} />
        </>
      )}

    </main>
  );
}