"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import GetProductByCategory from "@/api/productByCategory.api";
import GetSubcategoriesOnCategory from "@/api/subCategoryOnCategory.api";
import GetLoggedUserWishlist from "@/api/getUserWishlist.api";
import SingleProduct from "@/app/_components/SingleProduct/SingleProduct";
import { ProductType } from "@/types/product.type";
import { SubCategoryType } from "@/types/subCategory.type";

export default function SelectedCategory({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { status } = useSession();
  const [isFilter, setIsFilter] = useState(false);
  const [targetId, setTargetId] = useState("");
  const [categoryProducts, setCategoryProducts] = useState<ProductType[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategoryType[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchProductsInCategory() {
      setIsLoading(true);
      try {
        const { id } = await params;
        const [subCategoriesRes, categoryProductsRes] = await Promise.all([
          GetSubcategoriesOnCategory(id),
          GetProductByCategory(id),
        ]);

        if (!cancelled) {
          setCategoryProducts(
            Array.isArray(categoryProductsRes?.data)
              ? categoryProductsRes.data
              : [],
          );
          setSubCategories(
            Array.isArray(subCategoriesRes?.data) ? subCategoriesRes.data : [],
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    fetchProductsInCategory();
    return () => {
      cancelled = true;
    };
  }, [params]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    (async () => {
      try {
        const w = await GetLoggedUserWishlist();
        if (!cancelled && w?.data && Array.isArray(w.data)) {
          setWishlistIds(w.data.map((item: { id: string }) => item.id));
        }
      } catch {
        // Ignore transient wishlist fetch errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status]);

  const displayedProducts = isFilter
    ? categoryProducts.filter((product: ProductType) =>
        product.subcategory.some((sub) => sub._id === targetId),
      )
    : categoryProducts;

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto my-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        {subCategories.length > 0 && (
          <ul className="mb-8 flex flex-wrap items-center gap-2">
            <li>
              <button
                type="button"
                onClick={() => {
                  setIsFilter(false);
                  setTargetId("");
                }}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 sm:text-sm ${
                  !isFilter
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-secondary hover:text-primary"
                }`}
              >
                All
              </button>
            </li>
            {subCategories.map((subCategory: SubCategoryType) => (
              <li key={subCategory._id}>
                <button
                  type="button"
                  onClick={() => {
                    setIsFilter(true);
                    setTargetId(subCategory._id);
                  }}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 sm:text-sm ${
                    targetId === subCategory._id
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-gray-100 text-gray-700 hover:bg-secondary hover:text-primary"
                  }`}
                >
                  {subCategory.name}
                </button>
              </li>
            ))}
          </ul>
        )}

        {displayedProducts.length === 0 ? (
          <div className="my-20 text-center">
            <h1 className="text-2xl font-semibold text-foreground">
              No available products
            </h1>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {displayedProducts.map((currentProduct: ProductType) => (
              <SingleProduct
                key={currentProduct.id}
                product={currentProduct}
                wishlistIds={wishlistIds}
                setWishlistIds={setWishlistIds}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
