"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  Loader2,
  PackageCheck,
  RefreshCw,
  Search,
  SearchX,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import GetLoggedUserWishlist from "@/api/getUserWishlist.api";
import RemoveProductFromWishlist from "@/api/removeFromWishlist.api";
import { Button } from "@/components/ui/button";
import { WishlistProductType } from "@/types/wishlistProduct.type";
import AddBtn from "../_components/AddBtn/AddBtn";

/** Saved wishlist page with search, in-stock filter, and responsive product grid. */
export default function Wishlist() {
  const [products, setProducts] = useState<WishlistProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await GetLoggedUserWishlist();
      if (res?.status === "success" && Array.isArray(res.data)) {
        setProducts(res.data);
      } else {
        setError("Failed to load your wishlist.");
      }
    } catch {
      setError("An error occurred while loading your wishlist.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  async function handleRemove(productId: string) {
    setRemovingId(productId);
    try {
      const res = await RemoveProductFromWishlist(productId);
      if (res?.status === "success") {
        setProducts((prev) =>
          prev.filter((item) => item.id !== productId && item._id !== productId)
        );
        toast.success("Product removed from wishlist", {
          position: "top-center",
        });
      } else {
        toast.error("Couldn't remove product", { position: "top-center" });
      }
    } catch {
      toast.error("Couldn't remove product", { position: "top-center" });
    } finally {
      setRemovingId(null);
    }
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (inStockOnly && product.quantity <= 0) return false;
      if (!q) return true;
      const title = product.title?.toLowerCase() ?? "";
      const brand = product.brand?.name?.toLowerCase() ?? "";
      const category = product.category?.name?.toLowerCase() ?? "";
      return title.includes(q) || brand.includes(q) || category.includes(q);
    });
  }, [products, searchQuery, inStockOnly]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="loader" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto my-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Heart className="size-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-foreground">
            Couldn&apos;t load your wishlist
          </h1>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            onClick={fetchWishlist}
            className="mt-5 cursor-pointer rounded-full px-6"
          >
            <RefreshCw className="size-4" />
            <span>Try again</span>
          </Button>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="mx-auto my-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <Heart className="size-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Your wishlist is empty
          </h1>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            Tap the heart icon on any product to save it here for quick access
            later.
          </p>
          <Button asChild className="mt-6 h-10 rounded-full px-6 text-sm font-semibold">
            <Link href="/products">
              <span>Explore products</span>
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto my-8 max-w-7xl px-4 sm:my-10 sm:px-6 lg:px-8">
      {/* ---------- PAGE HEADER ---------- */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Saved Wishlist
            </h1>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              {products.length} {products.length === 1 ? "item" : "items"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep track of your favorite picks and move them to your cart
            anytime.
          </p>
        </div>

        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <span>Go to cart</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* ---------- SEARCH & IN-STOCK TOOLBAR ---------- */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved items or brands..."
            aria-label="Search wishlist"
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
          <button
            type="button"
            onClick={() => setInStockOnly((prev) => !prev)}
            aria-pressed={inStockOnly}
            className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors ${
              inStockOnly
                ? "border-primary bg-primary text-primary-foreground"
                : "border-gray-200 bg-white text-foreground hover:border-primary/40 hover:bg-secondary/60 hover:text-primary"
            }`}
          >
            <PackageCheck className="size-3.5" />
            <span>In stock only</span>
          </button>

          <span className="text-xs text-muted-foreground">
            Showing {filteredProducts.length} of {products.length}
          </span>
        </div>
      </div>

      {/* ---------- PRODUCT GRID ---------- */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <SearchX className="size-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-foreground">
            No matching saved items
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Try clearing your search or turning off the in-stock filter.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setInStockOnly(false);
            }}
            className="mt-4 h-9 cursor-pointer rounded-full px-5 text-xs font-semibold"
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const isOutOfStock = product.quantity <= 0;
            const isRemoving = removingId === product.id;

            return (
              <article
                key={product._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xs transition-all duration-300 hover:border-primary/30 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50">
                  <Link href={`/products/${product.id}`} className="block size-full">
                    <Image
                      src={product.imageCover}
                      alt={product.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  {/* Stock Badge */}
                  <span
                    className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xs ${
                      isOutOfStock
                        ? "bg-red-600/90 text-white"
                        : "bg-white/90 text-[#09291A]"
                    }`}
                  >
                    {isOutOfStock ? "Sold Out" : `${product.quantity} left`}
                  </span>

                  {/* Remove Button */}
                  <button
                    type="button"
                    disabled={isRemoving}
                    onClick={() => handleRemove(product.id)}
                    aria-label={`Remove ${product.title} from wishlist`}
                    className="absolute top-3 right-3 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-xs backdrop-blur-xs transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isRemoving ? (
                      <Loader2 className="size-4 animate-spin text-primary" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-semibold tracking-wider text-primary uppercase">
                        {[product.brand?.name, product.category?.name]
                          .filter(Boolean)
                          .join(" • ")}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        <span>{product.ratingsAverage}</span>
                        <span className="text-[11px] font-normal text-muted-foreground">
                          ({product.ratingsQuantity})
                        </span>
                      </span>
                    </div>

                    <Link
                      href={`/products/${product.id}`}
                      className="mt-1.5 line-clamp-2 text-sm font-bold text-foreground transition-colors hover:text-primary"
                    >
                      {product.title}
                    </Link>

                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-lg font-bold text-primary">
                        {product.price.toLocaleString()} EGP
                      </span>
                    </div>

                    <AddBtn id={product.id} disabled={isOutOfStock} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
