import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(3, "Enter your full name"),

  email: z.string().email("Enter a valid email address"),

  password: z.string()
    .min(6, "Minimum 6 characters required"),

  confirmPassword: z.string(),
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }
);

export type RegisterFormData = z.infer<typeof registerSchema>;