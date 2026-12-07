import * as z from "zod";

export const updateInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty("Name can't be empty")
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be 50 characters or fewer"),
  email: z
    .email("Please enter a valid email address")
    .nonempty("Email can't be empty")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"),
  phone: z
    .string()
    .trim()
    .regex(
      /^01[0125][0-9]{8}$/,
      "Enter a valid Egyptian mobile number (e.g. 01012345678)"
    ),
});

export type updateInfoSchemaType = z.infer<typeof updateInfoSchema>;