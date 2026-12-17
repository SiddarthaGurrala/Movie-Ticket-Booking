export interface Show {
  id: number;
  movieId: number;
  movieTitle: string;
  screenId: number;
  screenName: string;
  theatreId: number;
  theatreName: string;
  startTime: string;
  endTime: string;
  ticketPrice: number;
}

export interface ShowInput {
  movieId: number;
  screenId: number;
  startTime: string;
  endTime: string;
  ticketPrice: number;
}