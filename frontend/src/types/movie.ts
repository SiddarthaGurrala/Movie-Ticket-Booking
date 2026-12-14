export interface Movie {
  id: number;
  title: string;
  description: string;
  genre: string;
  duration: number;
  language: string;
  rating: number;
  posterUrl: string;
}

export type MovieInput = Omit<Movie, "id">;