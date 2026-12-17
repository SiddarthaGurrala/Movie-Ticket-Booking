import { z } from "zod";

const isMoviePosterUrl = (value: string) => {
  if (!value) return true;
  if (/^\/uploads\/movies\/[0-9a-f-]+\.(?:jpg|png|webp)$/i.test(value)) {
    return true;
  }
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const movieSchema = z.object({
  title: z.string().trim().min(2, "Enter a movie title"),
  description: z.string().trim().min(10, "Add a short movie description"),
  genre: z.string().trim().min(2, "Enter a genre"),
  durationMinutes: z.coerce.number().int().positive("Duration must be a positive number"),
  language: z.string().trim().min(2, "Enter a language"),
  releaseDate: z.string().optional().transform((value) => value || null),
  posterUrl: z.string().trim().refine(isMoviePosterUrl, "Enter a valid image URL")
    .transform((value) => value || null),
});

export type MovieFormInput = z.input<typeof movieSchema>;
export type MovieFormData = z.output<typeof movieSchema>;
