import { z } from "zod";

export const movieSchema = z.object({
  title: z.string().trim().min(2, "Enter a movie title"),
  description: z.string().trim().min(10, "Add a short movie description"),
  genre: z.string().trim().min(2, "Enter a genre"),
  duration: z.coerce.number().int().positive("Duration must be a positive number"),
  language: z.string().trim().min(2, "Enter a language"),
  rating: z.coerce.number().min(0, "Rating must be 0 or higher").max(10, "Rating cannot exceed 10"),
  posterUrl: z.string().trim().url("Enter a valid image URL"),
});

export type MovieFormInput = z.input<typeof movieSchema>;
export type MovieFormData = z.output<typeof movieSchema>;
