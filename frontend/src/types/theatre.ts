export interface Theatre {
  id: number;
  name: string;
  location: string;
}

export type TheatreInput = Omit<Theatre, "id">;