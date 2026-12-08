"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Layers,
  PackageOpen,
  RefreshCw,
  Search,
  SearchX,
  X,
} from "lucide-react";
import getCategoryDetails from "@/api/categoryDetails.api";
import GetLoggedUserWishlist from "@/api/getUserWishlist.api";
import GetProductByCategory from "@/api/productByCategory.api";
import GetSubcategoriesOnCategory from "@/api/subCategoryOnCategory.api";
import { CategoryDetailSkeleton } from "@/app/_components/Skeletons/PageSkeletons";
import { LogoMark } from "@/app/_components/Logo/Logo";
import SingleProduct from "@/app/_components/SingleProduct/SingleProduct";
import { Button } from "@/components/ui/button";
import { CategoryType } from "@/types/category.type";
import { ProductType } from "@/types/product.type";
import { SubCategoryType } from "@/types/subCategory.type";

type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating-desc"
  | "bestselling";

/** Category detail page with hero banner, subcategory pills, search, and sort controls. */
export default function SelectedCategory({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { status } = useSession();

  const [category, setCategory] = useState<CategoryType | null>(null);
  const [categoryProducts, setCategoryProducts] = useState<ProductType[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategoryType[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSubcategoryId, setSelectedSubcategoryId] =
    useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const fetchCategoryData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { id } = await params;
      const [categoryInfo, subCategoriesRes, categoryProductsRes] =
        await Promise.all([
          getCategoryDetails(id),
          GetSubcategoriesOnCategory(id),
          GetProductByCategory(id),
        ]);

      setCategory(categoryInfo);
      setCategoryProducts(
        Array.isArray(categoryProductsRes?.data) ? categoryProductsRes.data : []
      );
      setSubCategories(
        Array.isArray(subCategoriesRes?.data) ? subCategoriesRes.data : []
      );
    } catch {
      setError("Unable to load this category right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchCategoryData();
  }, [fetchCategoryData]);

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

  const displayedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = categoryProducts.filter((product) => {
      if (
        selectedSubcategoryId !== "all" &&
        !product.subcategory?.some((sub) => sub._id === selectedSubcategoryId)
      ) {
        return false;
      }

      if (q) {
        const title = product.title?.toLowerCase() ?? "";
        const brand = product.brand?.name?.toLowerCase() ?? "";
        if (!title.includes(q) && !brand.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        sorted.sort(
          (a, b) => (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0)
        );
        break;
      case "bestselling":
        sorted.sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));
        break;
      default:
        break;
    }

    return sorted;
  }, [categoryProducts, selectedSubcategoryId, searchQuery, sortBy]);

  if (isLoading) {
    return <CategoryDetailSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto my-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Layers className="size-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-foreground">
            Couldn&apos;t load category
          </h1>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            onClick={fetchCategoryData}
            className="mt-5 cursor-pointer rounded-full px-6"
          >
            <RefreshCw className="size-4" />
            <span>Try again</span>
          </Button>
        </div>
      </div>
    );
  }

  const categoryName =
    category?.name || categoryProducts[0]?.category?.name || "Category";
  const categoryImage =
    category?.image || categoryProducts[0]?.category?.image || "";

  const hasActiveFilters =
    selectedSubcategoryId !== "all" || searchQuery.trim() !== "";

  function resetFilters() {
    setSelectedSubcategoryId("all");
    setSearchQuery("");
    setSortBy("featured");
  }

  return (
    <div className="mx-auto my-8 max-w-7xl space-y-6 px-4 sm:my-10 sm:px-6 lg:px-8">
      {/* ---------- BREADCRUMB ---------- */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href="/categories"
          className="transition-colors hover:text-primary"
        >
          Categories
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-semibold text-foreground">{categoryName}</span>
      </nav>

      {/* ---------- COMPACT FOREST-GREEN HERO BANNER ---------- */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#09291A] via-[#0D4F31] to-[#116B43] p-5 text-white shadow-sm sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-10 opacity-[0.07]"
        >
          <LogoMark variant="white" className="size-56 sm:size-64" title="" />
        </div>

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#F8D54B] bg-white/10 shadow-xs sm:size-20">
              {categoryImage ? (
                <Image
                  src={categoryImage}
                  alt={categoryName}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <LogoMark variant="white" className="size-8" title="" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#F8D54B] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#09291A] uppercase">
                  Category
                </span>
                <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-xs">
                  {categoryProducts.length}{" "}
                  {categoryProducts.length === 1 ? "product" : "products"}
                </span>
              </div>

              <h1 className="mt-1.5 truncate text-2xl font-bold tracking-tight sm:text-3xl">
                {categoryName}
              </h1>
              <p className="mt-0.5 text-xs text-white/80 sm:text-sm">
                Explore curated {categoryName.toLowerCase()} picks and filter by
                subcategory.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              href="/categories"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:border-white/60 hover:bg-white/20"
            >
              <span>All Categories</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- SUBCATEGORY PILLS, SEARCH & SORT TOOLBAR ---------- */}
      {categoryProducts.length > 0 && (
        <section
          aria-label="Category filters"
          className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3"
        >
          {subCategories.length > 0 && (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setSelectedSubcategoryId("all")}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedSubcategoryId === "all"
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-white text-gray-700 hover:bg-secondary hover:text-primary"
                }`}
              >
                All ({categoryProducts.length})
              </button>

              {subCategories.map((subCategory) => {
                const active = selectedSubcategoryId === subCategory._id;
                return (
                  <button
                    key={subCategory._id}
                    type="button"
                    onClick={() => setSelectedSubcategoryId(subCategory._id)}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "bg-white text-gray-700 hover:bg-secondary hover:text-primary"
                    }`}
                  >
                    {subCategory.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search in ${categoryName}...`}
                aria-label={`Search products in ${categoryName}`}
                className="h-9 w-full rounded-full border border-gray-200 bg-white pl-10 pr-9 text-xs text-foreground placeholder:text-gray-400 transition-colors focus:border-primary focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="text-xs text-muted-foreground">
                Showing {displayedProducts.length} of {categoryProducts.length}
              </span>

              <div className="relative">
                <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort category products"
                  className="h-9 cursor-pointer appearance-none rounded-full border border-gray-200 bg-white py-0 pl-8 pr-8 text-xs leading-9 font-semibold text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating-desc">Top Rated</option>
                  <option value="bestselling">Best Selling</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------- PRODUCTS GRID OR EMPTY STATE ---------- */}
      {categoryProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <PackageOpen className="size-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-foreground sm:text-xl">
            No products in {categoryName} yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            Check back soon or explore other categories across our catalog.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="h-10 rounded-full px-6 text-sm font-semibold"
            >
              <Link href="/products">Browse all products</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-full px-5 text-sm font-semibold"
            >
              <Link href="/categories">All categories</Link>
            </Button>
          </div>
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <SearchX className="size-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-foreground">
            No matching products found
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {hasActiveFilters
              ? "Try switching subcategories or clearing your search query."
              : "Try adjusting your filters."}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={resetFilters}
            className="mt-4 h-9 cursor-pointer rounded-full px-5 text-xs font-semibold"
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {displayedProducts.map((currentProduct) => (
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
  );
}
