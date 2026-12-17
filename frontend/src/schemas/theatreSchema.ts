import { z } from "zod";

export const theatreSchema = z.object({
  name: z.string().trim().min(2, "Enter a theatre name"),
  city: z.string().trim().min(2, "Enter a city"),
  address: z.string().trim().min(2, "Enter a street address"),
});

export type TheatreFormData = z.infer<typeof theatreSchema>;
