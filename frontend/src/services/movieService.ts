import axiosInstance from "../api/axiosInstance";
import { isDemoMode } from "../config/appConfig";
import { mockMovies } from "../data/mockMovies";
import type { Movie, MovieInput } from "../types/movie";
import { nextDemoId, readDemoCollection, writeDemoCollection } from "./demoStore";

const DEMO_MOVIES_KEY = "cinebook.demo.movies";

function getDemoMovies(): Movie[] {
  return readDemoCollection(DEMO_MOVIES_KEY, mockMovies);
}

export const movieService = {
  async list(): Promise<Movie[]> {
    if (isDemoMode) {
      return getDemoMovies();
    }
    const response = await axiosInstance.get<Movie[]>("/movies");
    if (!Array.isArray(response.data)) {
      throw new Error("The movies endpoint returned an invalid response.");
    }
    return response.data;
  },

  async getById(id: number): Promise<Movie> {
    if (isDemoMode) {
      const movie = getDemoMovies().find((item) => item.id === id);
      if (!movie) {
        throw new Error("Movie not found.");
      }
      return movie;
    }
    const response = await axiosInstance.get<Movie>(`/movies/${id}`);
    return response.data;
  },

  async create(input: MovieInput): Promise<Movie> {
    if (isDemoMode) {
      const movies = getDemoMovies();
      const movie = { ...input, id: nextDemoId(movies) };
      writeDemoCollection(DEMO_MOVIES_KEY, [...movies, movie]);
      return movie;
    }
    const response = await axiosInstance.post<Movie>("/movies", input);
    return response.data;
  },

  async update(id: number, input: MovieInput): Promise<Movie> {
    if (isDemoMode) {
      const movies = getDemoMovies();
      if (!movies.some((item) => item.id === id)) {
        throw new Error("Movie not found.");
      }
      const updated = movies.map((item) => item.id === id ? { ...input, id } : item);
      writeDemoCollection(DEMO_MOVIES_KEY, updated);
      return updated.find((item) => item.id === id)!;
    }
    const response = await axiosInstance.put<Movie>(`/movies/${id}`, input);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    if (isDemoMode) {
      const movies = getDemoMovies();
      if (!movies.some((item) => item.id === id)) {
        throw new Error("Movie not found.");
      }
      writeDemoCollection(DEMO_MOVIES_KEY, movies.filter((item) => item.id !== id));
      return;
    }
    await axiosInstance.delete(`/movies/${id}`);
  },
};