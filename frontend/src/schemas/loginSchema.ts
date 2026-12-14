import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Minimum 6 characters required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;