"use server"


export default async function getAllCategories() {
  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/categories`,
      { cache: "no-store" }
    );
    if (!response.ok) return { data: [] };
    return await response.json();
  } catch {
    return { data: [] };
  }
}
