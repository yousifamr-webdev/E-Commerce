"use server";

export default async function getAllBrands() {
  try {
    const response = await fetch(`https://ecommerce.routemisr.com/api/v1/brands`, {
      cache: "no-store",
    });
    if (!response.ok) return { data: [] };
    return await response.json();
  } catch {
    return { data: [] };
  }
}
