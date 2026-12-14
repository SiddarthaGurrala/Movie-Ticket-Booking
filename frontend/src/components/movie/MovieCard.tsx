import { Star, Clock, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import type { Movie } from "../../types/movie";

interface MovieCardProps {
  movie: Movie;
}

export default function MovieCard({ movie }: MovieCardProps) {
  return (
    <div className="bg-card rounded-xl overflow-hidden
      border border-gray-800 hover:border-primary
      transition-all duration-300 group">

      <div className="relative overflow-hidden">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          className="w-full h-80 object-cover
          group-hover:scale-105 transition duration-500"
        />

        <div className="absolute top-3 right-3
          bg-black/80 px-3 py-1 rounded-full
          flex items-center gap-1">

          <Star size={15} className="text-yellow-400 fill-yellow-400" />
          <span>{movie.rating}</span>

        </div>
      </div>

      <div className="p-4">

        <h3 className="text-xl font-bold mb-2 truncate">
          {movie.title}
        </h3>

        <p className="text-secondary text-sm">
          {movie.genre} • {movie.language}
        </p>

        <div className="flex items-center gap-2
          text-secondary text-sm mt-3">
          <Clock size={16} />
          {movie.duration} mins
        </div>

        <Link
          to={`/movies/${movie.id}`}
          className="flex items-center justify-center gap-2
          bg-primary hover:bg-red-700 rounded-lg
          py-3 mt-5 font-semibold transition"
        >
          <Ticket size={18} />
          Book Now
        </Link>

      </div>
    </div>
  );
}