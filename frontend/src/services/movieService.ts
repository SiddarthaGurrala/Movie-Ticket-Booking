import axiosInstance from "../api/axiosInstance";
import type { Movie, MovieInput } from "../types/movie";

type UploadProgressHandler = (progress: number) => void;

export const movieService = {
  async list(): Promise<Movie[]> {
    const response = await axiosInstance.get<Movie[]>("/movies");
    if (!Array.isArray(response.data)) {
      throw new Error("The movies endpoint returned an invalid response.");
    }
    return response.data;
  },

  async getById(id: number): Promise<Movie> {
    const response = await axiosInstance.get<Movie>(`/movies/${id}`);
    return response.data;
  },

  async create(input: MovieInput): Promise<Movie> {
    const response = await axiosInstance.post<Movie>("/movies", input);
    return response.data;
  },

  async createWithPoster(
    input: MovieInput,
    poster: File,
    onProgress: UploadProgressHandler,
  ): Promise<Movie> {
    const formData = createMovieFormData(input, poster);
    const response = await axiosInstance.post<Movie>("/movies", formData, {
      onUploadProgress: (event) => {
        if (event.total) onProgress(Math.round((event.loaded / event.total) * 100));
      },
    });
    return response.data;
  },

  async update(id: number, input: MovieInput): Promise<Movie> {
    const response = await axiosInstance.put<Movie>(`/movies/${id}`, input);
    return response.data;
  },

  async updateWithPoster(
    id: number,
    input: MovieInput,
    poster: File,
    onProgress: UploadProgressHandler,
  ): Promise<Movie> {
    const formData = createMovieFormData(input, poster);
    const response = await axiosInstance.put<Movie>(`/movies/${id}`, formData, {
      onUploadProgress: (event) => {
        if (event.total) onProgress(Math.round((event.loaded / event.total) * 100));
      },
    });
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await axiosInstance.delete(`/movies/${id}`);
  },
};

function createMovieFormData(input: MovieInput, poster: File): FormData {
  const formData = new FormData();
  formData.append(
    "movie",
    new Blob([JSON.stringify(input)], { type: "application/json" }),
  );
  formData.append("poster", poster);
  return formData;
}
