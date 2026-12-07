"use server";


export default async function getAllOrders(userId: string) {
  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/orders/user/${userId}`,
      { cache: "no-store" }
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch orders (${response.status})`);
    }
    return await response.json();
  } catch (err) {
    throw err instanceof Error ? err : new Error("Failed to fetch orders");
  }
}
