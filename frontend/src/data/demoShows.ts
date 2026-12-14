import type { Show } from "../types/show";
import type { Movie } from "../types/movie";
import type { Theatre } from "../types/theatre";

export const showTimes = ["10:00 AM", "01:30 PM", "04:45 PM", "08:00 PM"];
export const demoTicketPrice = 250;
const DEMO_RESERVED_SEATS_KEY = "cinebook.demo.reservedSeats";

function dateKey(date: string): string {
  return date.replaceAll("-", "");
}

export function createDemoShowId(
  movieId: number,
  theatreId: number,
  date: string,
  timeIndex: number,
): string {
  return `demo-${movieId}-${theatreId}-${dateKey(date)}-${timeIndex}`;
}

export function getInitialDemoBookedSeats(showId: string): string[] {
  if (!parseDemoShowId(showId)) {
    return [];
  }
  let seed = 0;
  for (const character of showId) {
    seed = (seed * 31 + character.charCodeAt(0)) >>> 0;
  }
  const seats: string[] = [];
  "ABCDEFGH".split("").forEach((row, rowIndex) => {
    for (let column = 1; column <= 12; column += 1) {
      if ((rowIndex * 12 + column + seed) % 17 === 0) {
        seats.push(`${row}${column}`);
      }
    }
  });
  return seats;
}

function getSeatReservations(): Record<string, string[]> {
  const stored = localStorage.getItem(DEMO_RESERVED_SEATS_KEY);
  if (!stored) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Object.values(parsed).some((seats) => !Array.isArray(seats))
    ) {
      throw new Error("Stored demo seat reservations have an invalid format.");
    }
    return parsed as Record<string, string[]>;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("Stored demo seat reservations are invalid JSON.", { cause: error });
    }
    throw error;
  }
}

export function getDemoReservedSeats(showId: string): string[] {
  return getSeatReservations()[showId] ?? [];
}

export function reserveDemoSeats(showId: string, seats: string[]): void {
  const reservations = getSeatReservations();
  reservations[showId] = [...new Set([...(reservations[showId] ?? []), ...seats])];
  localStorage.setItem(DEMO_RESERVED_SEATS_KEY, JSON.stringify(reservations));
}

export function releaseDemoSeats(showId: string, seats: string[]): void {
  const reservations = getSeatReservations();
  reservations[showId] = (reservations[showId] ?? []).filter((seat) => !seats.includes(seat));
  localStorage.setItem(DEMO_RESERVED_SEATS_KEY, JSON.stringify(reservations));
}

export function createDemoShows(
  movie: Movie,
  theatre: Theatre,
  date: string,
): Show[] {
  return showTimes.map((time, timeIndex) => ({
    id: createDemoShowId(movie.id, theatre.id, date, timeIndex),
    movieId: movie.id,
    theatreId: theatre.id,
    date,
    time,
    price: demoTicketPrice,
    bookedSeats: [],
  }));
}

export function parseDemoShowId(id: string): Show | null {
  const match = /^demo-(\d+)-(\d+)-(\d{4})(\d{2})(\d{2})-(\d+)$/.exec(id);
  if (!match) {
    return null;
  }

  const [, movieId, theatreId, year, month, day, timeIndex] = match;
  const index = Number(timeIndex);
  const date = `${year}-${month}-${day}`;
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date ||
    !showTimes[index]
  ) {
    return null;
  }

  return {
    id,
    movieId: Number(movieId),
    theatreId: Number(theatreId),
    date,
    time: showTimes[index],
    price: demoTicketPrice,
    bookedSeats: [],
  };
}
