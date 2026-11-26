"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ProductType } from "@/types/product.type";
import GetLoggedUserWishlist from "@/api/getUserWishlist.api";
import AddProductToWishlist from "@/api/addToWishlist.api";
import RemoveProductFromWishlist from "@/api/removeFromWishlist.api";
import AddBtn from "../AddBtn/AddBtn";

export default function DetailsComponent({ data }: { data: ProductType }) {
  const { data: session, status } = useSession();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);

  const galleryImages = useMemo(() => {
    const raw = [data.imageCover, ...(data.images ?? [])].filter(Boolean);
    return Array.from(new Set(raw));
  }, [data.imageCover, data.images]);

  useEffect(() => {
    setActiveIndex(0);
  }, [data.id]);

  // Check if this product is already in the user's wishlist
  useEffect(() => {
    if (status !== "authenticated") {
      setIsInWishlist(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await GetLoggedUserWishlist();
        if (
          !cancelled &&
          res?.status === "success" &&
          Array.isArray(res.data)
        ) {
          const exists = res.data.some(
            (item: { id?: string; _id?: string }) =>
              item.id === data.id || item._id === data._id,
          );
          setIsInWishlist(exists);
        }
      } catch {
        // Ignore transient wishlist check errors
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, data.id, data._id]);

  async function handleToggleWishlist() {
    if (!session) {
      toast.error("You must be logged in to perform this action.", {
        position: "top-center",
      });
      return;
    }

    setWishLoading(true);
    try {
      if (isInWishlist) {
        setIsInWishlist(false);
        await RemoveProductFromWishlist(data.id);
        toast.success("Product was removed from your wishlist", {
          position: "top-center",
        });
      } else {
        setIsInWishlist(true);
        const res = await AddProductToWishlist(data.id);
        toast.success(res?.message || "Added to wishlist", {
          position: "top-center",
        });
      }
    } catch {
      setIsInWishlist((prev) => !prev);
      toast.error("An unexpected error has occurred", {
        position: "top-center",
      });
    } finally {
      setWishLoading(false);
    }
  }

  const isOutOfStock = data.quantity <= 0;
  const isBestseller =
    !isOutOfStock && typeof data.sold === "number" && data.sold >= 2000;
  const activeImage = galleryImages[activeIndex] || data.imageCover;

  const filledStars = Math.round(data.ratingsAverage ?? 0);

  return (
    <section className="mx-auto my-8 max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* ---------- BREADCRUMB ---------- */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm"
      >
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="size-3.5 shrink-0 text-gray-400" />
        <Link href="/products" className="transition-colors hover:text-primary">
          Products
        </Link>
        {data.category && (
          <>
            <ChevronRight className="size-3.5 shrink-0 text-gray-400" />
            <Link
              href={`/products?category=${data.category._id}&categoryName=${encodeURIComponent(
                data.category.name,
              )}`}
              className="transition-colors hover:text-primary"
            >
              {data.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="size-3.5 shrink-0 text-gray-400" />
        <span className="max-w-[220px] truncate font-semibold text-foreground sm:max-w-md">
          {data.title}
        </span>
      </nav>

      {/* ---------- MAIN PRODUCT LAYOUT ---------- */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* LEFT: IMAGE GALLERY */}
        <div className="lg:col-span-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-gray-100 bg-gray-50">
            <Image
              src={activeImage}
              alt={data.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-contain p-4 transition-all duration-300"
            />

            {/* Status Badges */}
            <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
              {isOutOfStock ? (
                <span className="rounded-full bg-gray-900/85 px-3 py-1 text-xs font-semibold text-white">
                  Out of stock
                </span>
              ) : isBestseller ? (
                <span className="rounded-full bg-brand-yellow px-3 py-1 text-xs font-bold text-brand-yellow-foreground shadow-xs">
                  Bestseller
                </span>
              ) : null}
            </div>

            {/* Gallery Prev/Next Controls */}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === 0 ? galleryImages.length - 1 : prev - 1,
                    )
                  }
                  aria-label="Previous product image"
                  className="absolute left-3 top-1/2 z-10 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-xs backdrop-blur-xs transition-colors hover:border-primary hover:text-primary"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === galleryImages.length - 1 ? 0 : prev + 1,
                    )
                  }
                  aria-label="Next product image"
                  className="absolute right-3 top-1/2 z-10 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-xs backdrop-blur-xs transition-colors hover:border-primary hover:text-primary"
                >
                  <ChevronRight className="size-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {galleryImages.length > 1 && (
            <div className="mt-3.5 grid grid-cols-5 gap-2.5">
              {galleryImages.map((img, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`relative aspect-square cursor-pointer overflow-hidden rounded-xl border-2 bg-gray-50 transition-all ${
                      selected
                        ? "border-primary ring-2 ring-primary/15"
                        : "border-gray-100 opacity-75 hover:border-primary/40 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${data.title} thumbnail ${idx + 1}`}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: PRODUCT INFO & ACTIONS */}
        <div className="flex flex-col lg:col-span-7">
          {/* Category + Brand Row */}
          <div className="flex flex-wrap items-center gap-2.5">
            {data.category && (
              <Link
                href={`/products?category=${data.category._id}&categoryName=${encodeURIComponent(
                  data.category.name,
                )}`}
                className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {data.category.name}
              </Link>
            )}

            {data.brand && (
              <Link
                href={`/products?brand=${data.brand._id}&brandName=${encodeURIComponent(
                  data.brand.name,
                )}`}
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {data.brand.image && (
                  <span className="relative size-4 overflow-hidden rounded-full bg-white">
                    <Image
                      src={data.brand.image}
                      alt={data.brand.name}
                      fill
                      sizes="16px"
                      className="object-contain"
                    />
                  </span>
                )}
                <span>{data.brand.name}</span>
              </Link>
            )}
          </div>

          {/* Title */}
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
            {data.title}
          </h1>

          {/* Rating, Reviews & Units Sold */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }, (_, idx) => (
                  <Star
                    key={idx}
                    className={`size-4 ${
                      idx < filledStars
                        ? "fill-amber-400 text-amber-400"
                        : "text-gray-200"
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-foreground">
                {data.ratingsAverage}
              </span>
              <span className="text-muted-foreground">
                ({data.ratingsQuantity ?? 0}{" "}
                {data.ratingsQuantity === 1 ? "review" : "reviews"})
              </span>
            </div>

            {typeof data.sold === "number" && data.sold > 0 && (
              <>
                <span className="text-gray-300">•</span>
                <span className="text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {data.sold.toLocaleString()}
                  </span>{" "}
                  sold
                </span>
              </>
            )}
          </div>

          {/* Price & Stock Status */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-gray-50/70 px-5 py-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-foreground">
                {data.price.toLocaleString()}
              </span>
              <span className="text-sm font-semibold text-muted-foreground">
                EGP
              </span>
            </div>

            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                <XCircle className="size-3.5" />
                <span>Out of stock</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                <CheckCircle2 className="size-3.5" />
                <span>In stock ({data.quantity} available)</span>
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mt-5">
            <h2 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600 sm:text-[15px]">
              {data.description}
            </p>
          </div>

          {/* Subcategory Tags */}
          {data.subcategory && data.subcategory.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {data.subcategory.map((sub) => (
                <span
                  key={sub._id}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-muted-foreground"
                >
                  #{sub.name}
                </span>
              ))}
            </div>
          )}

          {/* Action Row: Add to Cart + Wishlist */}
          <div className="mt-7 flex items-center gap-3">
            <div className="flex-1">
              <AddBtn id={data.id} disabled={isOutOfStock} />
            </div>

            <button
              type="button"
              disabled={wishLoading}
              onClick={handleToggleWishlist}
              aria-label={
                isInWishlist ? "Remove from wishlist" : "Add to wishlist"
              }
              className={`flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all active:scale-95 disabled:cursor-default ${
                isInWishlist
                  ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                  : "border-gray-200 bg-white text-foreground hover:border-primary/40 hover:bg-secondary/60 hover:text-primary"
              }`}
            >
              {wishLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Heart
                  className={`size-4 ${
                    isInWishlist ? "fill-red-500 text-red-500" : ""
                  }`}
                />
              )}
              <span className="hidden sm:inline">
                {isInWishlist ? "Saved" : "Wishlist"}
              </span>
            </button>
          </div>

          {/* Storefront Trust Strip */}
          <div className="mt-7 grid grid-cols-1 gap-3 border-t border-gray-100 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Truck className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Free Delivery
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Fast nationwide shipping
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <RotateCcw className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Easy Returns
                </p>
                <p className="text-[11px] text-muted-foreground">
                  14-day hassle-free return
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Secure Checkout
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Card & cash on delivery
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
