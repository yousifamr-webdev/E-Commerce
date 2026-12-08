import * as z from "zod";

export const registerSchema = z
  .object({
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
    password: z
      .string()
      .nonempty("Password can't be empty")
      .min(6, "Min length is 6 chars")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/,
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one symbol"
      ),
    rePassword: z.string().nonempty("Please confirm your password"),
    phone: z
      .string()
      .trim()
      .regex(
        /^01[0125][0-9]{8}$/,
        "Enter a valid Egyptian mobile number (e.g. 01012345678)"
      ),
  })
  .refine((object) => object.password === object.rePassword, {
    path: ["rePassword"],
    error: "Passwords do not match",
  });

export type registerSchemaType = z.infer<typeof registerSchema>;