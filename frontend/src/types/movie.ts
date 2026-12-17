export interface Movie {
  id: number;
  title: string;
  description: string | null;
  genre: string;
  durationMinutes: number;
  language: string;
  releaseDate: string | null;
  posterUrl: string | null;
  active: boolean;
}

export type MovieInput = Omit<Movie, "id" | "active">;