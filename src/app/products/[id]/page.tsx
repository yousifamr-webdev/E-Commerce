import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GetProductDetails from "@/api/productDetails.api";
import GetProductByCategory from "@/api/productByCategory.api";
import { ProductType } from "@/types/product.type";
import DetailsComponent from "../../_components/DetailsComponent/DetailsComponent";
import SingleProduct from "@/app/_components/SingleProduct/SingleProduct";

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const data = await GetProductDetails(id);

  if (!data) {
    return (
      <div className="mx-auto my-20 max-w-7xl px-4 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          No available products
        </h1>
      </div>
    );
  }

  const relatedRes = await GetProductByCategory(data.category._id);
  const relatedProducts: ProductType[] = Array.isArray(relatedRes?.data)
    ? relatedRes.data
        .filter(
          (item: ProductType) => item.id !== data.id && item._id !== data._id,
        )
        .slice(0, 6)
    : [];

  return (
    <>
      <DetailsComponent data={data} />

      {relatedProducts.length > 0 && (
        <section className="mx-auto my-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Related products
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                More picks from {data.category.name}.
              </p>
            </div>

            <Link
              href={`/products?category=${data.category._id}&categoryName=${encodeURIComponent(
                data.category.name,
              )}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {relatedProducts.map((currentProduct) => (
              <SingleProduct product={currentProduct} key={currentProduct.id} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
