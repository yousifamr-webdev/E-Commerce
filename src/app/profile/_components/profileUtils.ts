import { AxiosError } from "axios";

/** Extracts a user-friendly error message from an Axios or unknown error. */
export function getApiErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data as
      | { errors?: { msg?: string }; message?: string }
      | undefined;
    return data?.errors?.msg || data?.message || "Something went wrong";
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "Something went wrong";
}

/** Returns up to two uppercase initials from a user's display name. */
export function getUserInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
