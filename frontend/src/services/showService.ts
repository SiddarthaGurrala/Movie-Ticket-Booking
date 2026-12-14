import axiosInstance from "../api/axiosInstance";
import { isDemoMode } from "../config/appConfig";
import { mockMovies } from "../data/mockMovies";
import { mockTheatres } from "../data/mockTheatres";
import {
  createDemoShows,
  getDemoReservedSeats,
  getInitialDemoBookedSeats,
  parseDemoShowId,
} from "../data/demoShows";
import type { Show, ShowInput } from "../types/show";
import { readDemoCollection, writeDemoCollection } from "./demoStore";

const DEMO_SHOWS_KEY = "cinebook.demo.shows";

function getDemoShows(): Show[] {
  const stored = localStorage.getItem(DEMO_SHOWS_KEY);
  if (stored) {
    return readDemoCollection<Show>(DEMO_SHOWS_KEY, []).map(withDemoBookedSeats);
  }

  const dates = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });
  return mockMovies.flatMap((movie) =>
    mockTheatres.flatMap((theatre) =>
      dates.flatMap((date) => createDemoShows(movie, theatre, date)),
    ),
  ).map(withDemoBookedSeats);
}

function withDemoBookedSeats(show: Show): Show {
  const showId = String(show.id);
  const generatedSeats = parseDemoShowId(showId)
    ? getInitialDemoBookedSeats(showId)
    : show.bookedSeats ?? [];
  return {
    ...show,
    bookedSeats: [...new Set([...generatedSeats, ...getDemoReservedSeats(showId)])],
  };
}

function findGeneratedDemoShow(id: string): Show | undefined {
  const parsed = parseDemoShowId(id);
  if (!parsed) {
    return undefined;
  }
  const movie = readDemoCollection("cinebook.demo.movies", mockMovies)
    .find((item) => item.id === parsed.movieId);
  const theatre = readDemoCollection("cinebook.demo.theatres", mockTheatres)
    .find((item) => item.id === parsed.theatreId);
  if (!movie || !theatre) {
    return undefined;
  }
  const show = createDemoShows(movie, theatre, parsed.date).find((item) => item.id === id);
  return show ? withDemoBookedSeats(show) : undefined;
}

export const showService = {
  async list(): Promise<Show[]> {
    if (isDemoMode) {
      return getDemoShows();
    }
    const response = await axiosInstance.get<Show[]>("/shows");
    if (!Array.isArray(response.data)) {
      throw new Error("The shows endpoint returned an invalid response.");
    }
    return response.data;
  },

  async listForMovie(movieId: number, date: string): Promise<Show[]> {
    if (isDemoMode) {
      const demoShows = getDemoShows().filter(
        (show) => show.movieId === movieId && show.date === date,
      );
      if (demoShows.length > 0) {
        return demoShows;
      }
      const movie = readDemoCollection("cinebook.demo.movies", mockMovies)
        .find((item) => item.id === movieId);
      if (!movie) {
        return [];
      }
      const theatres = readDemoCollection("cinebook.demo.theatres", mockTheatres);
      return theatres.flatMap((theatre) =>
        createDemoShows(movie, theatre, date).map(withDemoBookedSeats),
      );
    }
    const response = await axiosInstance.get<Show[]>("/shows", {
      params: { movieId, date },
    });
    if (!Array.isArray(response.data)) {
      throw new Error("The shows endpoint returned an invalid response.");
    }
    return response.data;
  },

  async getById(id: string): Promise<Show> {
    if (isDemoMode) {
      const storedShow = getDemoShows().find((show) => String(show.id) === id);
      const generatedShow = findGeneratedDemoShow(id);
      const show = storedShow ?? generatedShow;
      if (!show) {
        throw new Error("Show not found.");
      }
      return show;
    }
    const response = await axiosInstance.get<Show>(`/shows/${encodeURIComponent(id)}`);
    return response.data;
  },

  async create(input: ShowInput): Promise<Show> {
    if (isDemoMode) {
      const shows = getDemoShows();
      const show: Show = { ...input, id: `demo-admin-${Date.now()}`, bookedSeats: [] };
      writeDemoCollection(DEMO_SHOWS_KEY, [...shows, show]);
      return show;
    }
    const response = await axiosInstance.post<Show>("/shows", input);
    return response.data;
  },

  async update(id: string, input: ShowInput): Promise<Show> {
    if (isDemoMode) {
      const shows = getDemoShows();
      if (!shows.some((show) => String(show.id) === id)) {
        throw new Error("Show not found.");
      }
      const updated = shows.map((show) =>
        String(show.id) === id ? { ...input, id, bookedSeats: show.bookedSeats } : show,
      );
      writeDemoCollection(DEMO_SHOWS_KEY, updated);
      return updated.find((show) => String(show.id) === id)!;
    }
    const response = await axiosInstance.put<Show>(`/shows/${encodeURIComponent(id)}`, input);
    return response.data;
  },

  async remove(id: string): Promise<void> {
    if (isDemoMode) {
      const shows = getDemoShows();
      if (!shows.some((show) => String(show.id) === id)) {
        throw new Error("Show not found.");
      }
      writeDemoCollection(
        DEMO_SHOWS_KEY,
        shows.filter((show) => String(show.id) !== id),
      );
      return;
    }
    await axiosInstance.delete(`/shows/${encodeURIComponent(id)}`);
  },
};