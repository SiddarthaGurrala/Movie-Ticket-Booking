import { useState } from "react";
import { Search } from "lucide-react";
import MovieList from "../components/movie/MovieList";
import { mockMovies } from "../data/mockMovies";

export default function MoviesPage() {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");

  const genres = ["All", "Action", "Sci-Fi", "Drama"];

  const filteredMovies = mockMovies.filter((movie) => {
    const matchesSearch = movie.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesGenre =
      genre === "All" || movie.genre.includes(genre);

    return matchesSearch && matchesGenre;
  });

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

      <p className="text-secondary mb-6">
        {filteredMovies.length} movies found
      </p>

      <MovieList movies={filteredMovies} />

    </main>
  );
}