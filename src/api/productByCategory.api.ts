"use server";

export default async function GetProductByCategory(categoryId: string) {
  try {
    const res = await fetch(
      `https://ecommerce.routemisr.com/api/v1/products?category[in]=${categoryId}`,
      {
        method: "GET",
        cache: "no-store",
      }
    );
    if (!res.ok) {
      throw new Error(`Failed to fetch category products (${res.status})`);
    }
    return await res.json();
  } catch (err) {
    throw err instanceof Error
      ? err
      : new Error("Failed to fetch category products");
  }
}
