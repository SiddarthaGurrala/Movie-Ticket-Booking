export interface Theatre {
  id: number;
  name: string;
  city: string;
  address: string;
}

export type TheatreInput = Omit<Theatre, "id">;