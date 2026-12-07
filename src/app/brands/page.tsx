import React from "react";
import getAllBrands from "@/api/allBrands.api";
import BrandsGrid from "../_components/BrandsGrid/BrandsGrid";

export const dynamic = "force-dynamic";

export default async function Brands() {
  const res = await getAllBrands();
  const brands = Array.isArray(res?.data) ? res.data : [];

  return <BrandsGrid brands={brands} />;
}
