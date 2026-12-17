import { z } from "zod";

export const showSchema = z.object({
  movieId: z.coerce.number().int().positive("Select a movie"),
  screenId: z.coerce.number().int().positive("Select a screen"),
  startTime: z.string().min(1, "Select a start time"),
  endTime: z.string().min(1, "Select an end time"),
  ticketPrice: z.coerce.number().positive("Ticket price must be greater than zero"),
}).refine(
  (show) => show.endTime > show.startTime,
  { message: "End time must be after start time", path: ["endTime"] },
);

export type ShowFormInput = z.input<typeof showSchema>;
export type ShowFormData = z.output<typeof showSchema>;
