import type { Movie } from "../types/movie";

export const mockMovies: Movie[] = [
  {
    id: 1,
    title: "Interstellar",
    description: "A journey beyond the stars to save humanity.",
    genre: "Sci-Fi",
    duration: 169,
    language: "English",
    rating: 8.7,
    posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  },
  {
    id: 2,
    title: "Inception",
    description: "A thief enters the world of dreams.",
    genre: "Action / Sci-Fi",
    duration: 148,
    language: "English",
    rating: 8.8,
    posterUrl: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  },
  {
    id: 3,
    title: "The Dark Knight",
    description: "Batman faces his greatest enemy.",
    genre: "Action",
    duration: 152,
    language: "English",
    rating: 9.0,
    posterUrl: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
  },
  {
    id: 4,
    title: "Oppenheimer",
    description: "The story of the father of the atomic bomb.",
    genre: "Drama",
    duration: 180,
    language: "English",
    rating: 8.5,
    posterUrl: "https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg",
  },
];