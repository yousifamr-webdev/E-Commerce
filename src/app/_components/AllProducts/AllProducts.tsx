"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import getProducts from "@/api/products.api";
import GetLoggedUserWishlist from "@/api/getUserWishlist.api";
import { ProductType } from "@/types/product.type";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import SingleProduct from "../SingleProduct/SingleProduct";
import GrabitLoader from "../GrabitLoader/GrabitLoader";

type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating-desc"
  | "bestselling";

const ITEMS_PER_PAGE = 12;

const PRICE_PRESETS = [
  { label: "Under 500", min: "", max: "500" },
  { label: "500 – 1,500", min: "500", max: "1500" },
  { label: "1,500 – 5,000", min: "1500", max: "5000" },
  { label: "5,000+", min: "5000", max: "" },
];

const RATING_OPTIONS = [
  { label: "Any rating", value: 0 },
  { label: "4.5 & up", value: 4.5 },
  { label: "4.0 & up", value: 4 },
  { label: "3.0 & up", value: 3 },
];

function AllProductsContent() {
  const { status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const sectionRef = useRef<HTMLElement>(null);

  const query = searchParams.get("q")?.trim() ?? "";
  const urlCategory = searchParams.get("category")?.trim() ?? "";
  const urlCategoryName = searchParams.get("categoryName")?.trim() ?? "";
  const urlBrand = searchParams.get("brand")?.trim() ?? "";
  const urlBrandName = searchParams.get("brandName")?.trim() ?? "";

  const [products, setProducts] = useState<ProductType[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    urlCategory || "all",
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    urlBrand ? [urlBrand] : [],
  );
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Sync incoming category / brand query params into filter state
  useEffect(() => {
    setSelectedCategory(urlCategory || "all");
  }, [urlCategory]);

  useEffect(() => {
    setSelectedBrands(urlBrand ? [urlBrand] : []);
  }, [urlBrand]);

  function clearUrlParams(keys: string[]) {
    const params = new URLSearchParams(searchParams.toString());
    let changed = false;
    keys.forEach((key) => {
      if (params.has(key)) {
        params.delete(key);
        changed = true;
      }
    });
    if (changed) {
      const next = params.toString();
      router.replace(next ? `${pathname}?${next}` : pathname, {
        scroll: false,
      });
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function loadCatalog() {
      setLoading(true);
      try {
        const data = await getProducts("?limit=100");
        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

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

  // Derive available categories and brands with item counts from catalog
  const availableCategories = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    products.forEach((p) => {
      if (!p.category?._id) return;
      const existing = map.get(p.category._id);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(p.category._id, {
          id: p.category._id,
          name: p.category.name,
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [products]);

  const availableBrands = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    products.forEach((p) => {
      if (!p.brand?._id) return;
      const existing = map.get(p.brand._id);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(p.brand._id, {
          id: p.brand._id,
          name: p.brand.name,
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [products]);

  // Filter + sort catalog
  const filteredProducts = useMemo(() => {
    const q = query.toLowerCase();
    const min = minPrice.trim() !== "" ? Number(minPrice) : null;
    const max = maxPrice.trim() !== "" ? Number(maxPrice) : null;

    const list = products.filter((product) => {
      if (q) {
        const title = product.title?.toLowerCase() ?? "";
        const brand = product.brand?.name?.toLowerCase() ?? "";
        const category = product.category?.name?.toLowerCase() ?? "";
        if (!title.includes(q) && !brand.includes(q) && !category.includes(q)) {
          return false;
        }
      }

      if (
        selectedCategory !== "all" &&
        product.category?._id !== selectedCategory
      ) {
        return false;
      }

      if (
        selectedBrands.length > 0 &&
        (!product.brand?._id || !selectedBrands.includes(product.brand._id))
      ) {
        return false;
      }

      if (min !== null && !Number.isNaN(min) && product.price < min) {
        return false;
      }

      if (max !== null && !Number.isNaN(max) && product.price > max) {
        return false;
      }

      if (minRating > 0 && (product.ratingsAverage ?? 0) < minRating) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        sorted.sort(
          (a, b) => (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0),
        );
        break;
      case "bestselling":
        sorted.sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));
        break;
      default:
        break;
    }

    return sorted;
  }, [
    products,
    query,
    selectedCategory,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    sortBy,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    query,
    selectedCategory,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(page, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const drawerFilterCount =
    selectedBrands.length +
    (minPrice.trim() !== "" || maxPrice.trim() !== "" ? 1 : 0) +
    (minRating > 0 ? 1 : 0);

  const hasAnyActiveFilter =
    Boolean(query) ||
    selectedCategory !== "all" ||
    drawerFilterCount > 0 ||
    sortBy !== "featured";

  function handleSelectCategory(categoryId: string) {
    setSelectedCategory(categoryId);
    if (urlCategory && categoryId !== urlCategory) {
      clearUrlParams(["category", "categoryName"]);
    }
  }

  function toggleBrand(brandId: string) {
    setSelectedBrands((prev) => {
      const next = prev.includes(brandId)
        ? prev.filter((id) => id !== brandId)
        : [...prev, brandId];
      if (urlBrand && !next.includes(urlBrand)) {
        clearUrlParams(["brand", "brandName"]);
      }
      return next;
    });
  }

  function resetAllFilters() {
    setSelectedCategory("all");
    setSelectedBrands([]);
    setMinPrice("");
    setMaxPrice("");
    setMinRating(0);
    setSortBy("featured");
    setPage(1);
    clearUrlParams(["q", "category", "categoryName", "brand", "brandName"]);
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const selectedCategoryName =
    availableCategories.find((c) => c.id === selectedCategory)?.name ||
    (selectedCategory === urlCategory ? urlCategoryName : "");

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <GrabitLoader />
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="mx-auto my-10 max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8"
    >
      {/* ---------- SECTION HEADER ---------- */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Explore products
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Handpicked deals updated daily.
          </p>
        </div>

        <span className="rounded-full bg-secondary px-3.5 py-1 text-xs font-semibold text-primary">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "product" : "products"}
        </span>
      </div>

      {/* ---------- HORIZONTAL TOOLBAR ---------- */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Quick Category Pills */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleSelectCategory("all")}
            className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === "all"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "bg-white text-gray-700 hover:bg-secondary hover:text-primary"
            }`}
          >
            All
          </button>

          {availableCategories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-white text-gray-700 hover:bg-secondary hover:text-primary"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Right Controls: Sort + Filters Sheet Trigger */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="relative flex-1 sm:flex-none">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-9 w-full cursor-pointer appearance-none rounded-full border border-gray-200 bg-white py-0 pl-8 pr-8 text-xs leading-9 font-semibold text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none sm:w-auto"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Top Rated</option>
              <option value="bestselling">Best Selling</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          </div>

          <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors ${
                  drawerFilterCount > 0
                    ? "border-primary bg-secondary text-primary"
                    : "border-gray-200 bg-white text-foreground hover:border-primary/40 hover:bg-secondary/60 hover:text-primary"
                }`}
              >
                <SlidersHorizontal className="size-3.5" />
                <span>Filters</span>
                {drawerFilterCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {drawerFilterCount}
                  </span>
                )}
              </button>
            </SheetTrigger>

            <SheetContent
              side="right"
              className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
            >
              <SheetHeader className="border-b border-gray-100 px-6 py-4">
                <SheetTitle className="text-lg font-bold text-foreground">
                  Filter Products
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Narrow down results by category, brand, price, and rating.
                </SheetDescription>
              </SheetHeader>

              <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                {/* Category Filter */}
                <div>
                  <h3 className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    Category
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectCategory("all")}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedCategory === "all"
                          ? "bg-primary text-primary-foreground"
                          : "bg-gray-100 text-gray-700 hover:bg-secondary hover:text-primary"
                      }`}
                    >
                      All ({products.length})
                    </button>
                    {availableCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                          selectedCategory === cat.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-gray-100 text-gray-700 hover:bg-secondary hover:text-primary"
                        }`}
                      >
                        {cat.name} ({cat.count})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div>
                  <h3 className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    Price Range (EGP)
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="filter-min-price"
                        className="mb-1 block text-[11px] font-medium text-muted-foreground"
                      >
                        Min
                      </label>
                      <Input
                        id="filter-min-price"
                        type="number"
                        min={0}
                        placeholder="0"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="h-9 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="filter-max-price"
                        className="mb-1 block text-[11px] font-medium text-muted-foreground"
                      >
                        Max
                      </label>
                      <Input
                        id="filter-max-price"
                        type="number"
                        min={0}
                        placeholder="Any"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="h-9 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {PRICE_PRESETS.map((preset) => {
                      const active =
                        minPrice === preset.min && maxPrice === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            if (active) {
                              setMinPrice("");
                              setMaxPrice("");
                            } else {
                              setMinPrice(preset.min);
                              setMaxPrice(preset.max);
                            }
                          }}
                          className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? "bg-primary text-primary-foreground"
                              : "bg-gray-100 text-gray-600 hover:bg-secondary hover:text-primary"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Minimum Rating Filter */}
                <div>
                  <h3 className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    Minimum Rating
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {RATING_OPTIONS.map((option) => {
                      const active = minRating === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setMinRating(option.value)}
                          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? "border-primary bg-secondary text-primary"
                              : "border-gray-200 bg-white text-gray-700 hover:border-primary/40"
                          }`}
                        >
                          {option.value > 0 && (
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          )}
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Brand Filter */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                      Brands
                    </h3>
                    {selectedBrands.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBrands([]);
                          clearUrlParams(["brand", "brandName"]);
                        }}
                        className="cursor-pointer text-[11px] font-semibold text-primary hover:underline"
                      >
                        Clear brands
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableBrands.map((brand) => {
                      const active = selectedBrands.includes(brand.id);
                      return (
                        <button
                          key={brand.id}
                          type="button"
                          onClick={() => toggleBrand(brand.id)}
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-gray-200 bg-white text-gray-700 hover:border-primary/40 hover:text-primary"
                          }`}
                        >
                          {brand.name}{" "}
                          <span
                            className={
                              active
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground"
                            }
                          >
                            ({brand.count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <SheetFooter className="flex-row items-center gap-2.5 border-t border-gray-100 px-6 py-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetAllFilters}
                  className="flex-1 cursor-pointer rounded-full"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reset</span>
                </Button>
                <Button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="flex-1 cursor-pointer rounded-full"
                >
                  Show {filteredProducts.length} results
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* ---------- ACTIVE FILTER CHIPS ---------- */}
      {hasAnyActiveFilter && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {query && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              <span>Search: &ldquo;{query}&rdquo;</span>
              <button
                type="button"
                onClick={() => clearUrlParams(["q"])}
                aria-label="Clear search query"
                className="cursor-pointer rounded-full p-0.5 hover:bg-primary/15"
              >
                <X className="size-3" />
              </button>
            </span>
          )}

          {selectedCategory !== "all" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              <span>Category: {selectedCategoryName || "Selected"}</span>
              <button
                type="button"
                onClick={() => handleSelectCategory("all")}
                aria-label="Remove category filter"
                className="cursor-pointer rounded-full p-0.5 hover:bg-primary/15"
              >
                <X className="size-3" />
              </button>
            </span>
          )}

          {selectedBrands.map((brandId) => {
            const brandName =
              availableBrands.find((b) => b.id === brandId)?.name ||
              (brandId === urlBrand ? urlBrandName : "Selected brand");
            return (
              <span
                key={brandId}
                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary"
              >
                <span>Brand: {brandName}</span>
                <button
                  type="button"
                  onClick={() => toggleBrand(brandId)}
                  aria-label={`Remove ${brandName} filter`}
                  className="cursor-pointer rounded-full p-0.5 hover:bg-primary/15"
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}

          {(minPrice.trim() !== "" || maxPrice.trim() !== "") && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              <span>
                Price: {minPrice || "0"} – {maxPrice || "∞"} EGP
              </span>
              <button
                type="button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                }}
                aria-label="Remove price filter"
                className="cursor-pointer rounded-full p-0.5 hover:bg-primary/15"
              >
                <X className="size-3" />
              </button>
            </span>
          )}

          {minRating > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              <span>{minRating}★ & up</span>
              <button
                type="button"
                onClick={() => setMinRating(0)}
                aria-label="Remove rating filter"
                className="cursor-pointer rounded-full p-0.5 hover:bg-primary/15"
              >
                <X className="size-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={resetAllFilters}
            className="cursor-pointer px-2 py-1 text-xs font-semibold text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* ---------- PRODUCTS GRID ---------- */}
      {paginatedProducts.length === 0 ? (
        <div className="my-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <SearchX className="size-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-foreground">
            No matching products found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try adjusting or clearing your filters to explore more items.
          </p>
          <Button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 cursor-pointer rounded-full px-6"
          >
            Reset all filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {paginatedProducts.map((currentProduct) => (
            <SingleProduct
              key={currentProduct.id}
              product={currentProduct}
              wishlistIds={wishlistIds}
              setWishlistIds={setWishlistIds}
            />
          ))}
        </div>
      )}

      {/* ---------- DYNAMIC NUMBERED PAGINATION ---------- */}
      {totalPages > 1 && (
        <nav
          aria-label="Products pagination"
          className="mt-10 flex items-center justify-center gap-2"
        >
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => handlePageChange(safePage - 1)}
            aria-label="Previous page"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-primary hover:bg-secondary/60 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (num) => (
              <button
                key={num}
                type="button"
                onClick={() => handlePageChange(num)}
                aria-current={safePage === num ? "page" : undefined}
                className={`flex size-9 cursor-pointer items-center justify-center rounded-full text-sm font-semibold transition-all active:scale-95 ${
                  safePage === num
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-primary/40 hover:bg-secondary hover:text-primary"
                }`}
              >
                {num}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => handlePageChange(safePage + 1)}
            aria-label="Next page"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-primary hover:bg-secondary/60 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </section>
  );
}

export default function AllProducts() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <GrabitLoader />
        </div>
      }
    >
      <AllProductsContent />
    </Suspense>
  );
}
