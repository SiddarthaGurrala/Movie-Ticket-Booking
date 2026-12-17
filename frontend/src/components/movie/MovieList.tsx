import MovieCard from "./MovieCard";
import type { Movie } from "../../types/movie";

interface MovieListProps {
  movies: Movie[];
}

export default function MovieList({ movies }: MovieListProps) {
  if (movies.length === 0) {
    return (
      <p className="text-center text-secondary py-16">
        No movies are currently available.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2
      lg:grid-cols-3 xl:grid-cols-4 gap-6">

      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}

    </div>
  );
}