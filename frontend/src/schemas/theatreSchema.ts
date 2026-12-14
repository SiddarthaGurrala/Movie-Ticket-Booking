import { z } from "zod";

export const theatreSchema = z.object({
  name: z.string().trim().min(2, "Enter a theatre name"),
  location: z.string().trim().min(2, "Enter a location"),
});

export type TheatreFormData = z.infer<typeof theatreSchema>;
