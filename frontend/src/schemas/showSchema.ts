import { z } from "zod";

export const showSchema = z.object({
  movieId: z.coerce.number().int().positive("Select a movie"),
  theatreId: z.coerce.number().int().positive("Select a theatre"),
  date: z.string().min(1, "Select a date"),
  time: z.string().trim().min(1, "Enter a showtime"),
  price: z.coerce.number().positive("Ticket price must be greater than zero"),
});

export type ShowFormInput = z.input<typeof showSchema>;
export type ShowFormData = z.output<typeof showSchema>;
