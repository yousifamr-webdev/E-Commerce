"use server";

/** Fetches a single category's details (name, slug, image) by ID. */
export default async function getCategoryDetails(categoryId: string) {
  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/categories/${categoryId}`,
      { cache: "no-store" }
    );
    if (!response.ok) return null;
    const payload = await response.json();
    return payload?.data ?? null;
  } catch {
    return null;
  }
}
