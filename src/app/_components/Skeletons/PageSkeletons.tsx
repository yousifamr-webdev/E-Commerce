"use client";

import React from "react";
import { RegisterActiveSkeleton } from "@/context/LoadingContext";

function SkeletonBlock({
  className = "",
  mint = false,
}: {
  className?: string;
  mint?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`shimmer-surface rounded-xl ${
        mint ? "bg-[#EBF4EF]/80" : "bg-gray-100"
      } ${className}`.trim()}
    />
  );
}

function ProductCardSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-2xs">
      <SkeletonBlock mint className="aspect-square w-full rounded-xl" />
      <div className="space-y-2">
        <SkeletonBlock className="h-2.5 w-1/2 rounded-full" />
        <SkeletonBlock className="h-3.5 w-5/6 rounded-full" />
        <div className="flex items-center justify-between pt-1">
          <SkeletonBlock mint className="h-4 w-16 rounded-full" />
          <SkeletonBlock className="size-8 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Route-level storefront skeleton used in src/app/loading.tsx. */
export function StorefrontSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading storefront"
      className="mx-auto my-6 max-w-7xl space-y-8 px-4 sm:my-8 sm:px-6 lg:px-8"
    >
      <RegisterActiveSkeleton />
      <span className="sr-only">Loading page...</span>

      {/* Hero banner skeleton */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SkeletonBlock
          mint
          className="h-64 w-full rounded-3xl sm:h-80 lg:col-span-8"
        />
        <div className="hidden gap-4 lg:col-span-4 lg:grid lg:grid-rows-2">
          <SkeletonBlock className="h-full w-full rounded-2xl" />
          <SkeletonBlock mint className="h-full w-full rounded-2xl" />
        </div>
      </div>

      {/* Category strip skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>

      {/* Product grid skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Product grid skeleton matching AllProducts toolbar + 12-card grid. */
export function ProductGridSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading products"
      className="mx-auto my-10 max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <RegisterActiveSkeleton />
      <span className="sr-only">Loading products...</span>

      <div className="mb-5 flex items-end justify-between gap-3">
        <div className="space-y-2">
          <SkeletonBlock mint className="h-7 w-44 rounded-full" />
          <SkeletonBlock className="h-4 w-56 rounded-full" />
        </div>
        <SkeletonBlock mint className="h-7 w-24 rounded-full" />
      </div>

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-8 w-20 shrink-0 rounded-full" />
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-9 w-36 rounded-full" />
          <SkeletonBlock mint className="h-9 w-24 rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

/** Category detail skeleton matching breadcrumb, hero banner, filters, and grid. */
export function CategoryDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading category"
      className="mx-auto my-8 max-w-7xl space-y-6 px-4 sm:my-10 sm:px-6 lg:px-8"
    >
      <RegisterActiveSkeleton />
      <span className="sr-only">Loading category...</span>

      <div className="flex items-center gap-2">
        <SkeletonBlock className="h-3.5 w-12 rounded-full" />
        <SkeletonBlock className="h-3.5 w-20 rounded-full" />
        <SkeletonBlock mint className="h-3.5 w-24 rounded-full" />
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <SkeletonBlock mint className="size-16 shrink-0 rounded-2xl sm:size-20" />
            <div className="space-y-2.5">
              <div className="flex gap-2">
                <SkeletonBlock mint className="h-5 w-20 rounded-full" />
                <SkeletonBlock className="h-5 w-24 rounded-full" />
              </div>
              <SkeletonBlock className="h-7 w-44 rounded-full" />
              <SkeletonBlock className="h-4 w-64 max-w-full rounded-full" />
            </div>
          </div>
          <SkeletonBlock mint className="h-9 w-32 rounded-full" />
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3">
        <div className="flex items-center gap-2 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-8 w-24 shrink-0 rounded-full" />
          ))}
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <SkeletonBlock className="h-9 w-full rounded-full sm:max-w-xs" />
          <SkeletonBlock className="h-9 w-36 rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Wishlist skeleton matching header, filter toolbar, and 4-column card grid. */
export function WishlistSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading wishlist"
      className="mx-auto my-8 max-w-7xl space-y-6 px-4 sm:my-10 sm:px-6 lg:px-8"
    >
      <RegisterActiveSkeleton />
      <span className="sr-only">Loading wishlist...</span>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <SkeletonBlock mint className="h-8 w-44 rounded-full" />
            <SkeletonBlock mint className="h-6 w-20 rounded-full" />
          </div>
          <SkeletonBlock className="h-4 w-72 max-w-full rounded-full" />
        </div>
        <SkeletonBlock mint className="h-4 w-20 rounded-full" />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
        <SkeletonBlock className="h-9 w-full rounded-full sm:max-w-sm" />
        <SkeletonBlock mint className="h-9 w-32 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-2xs"
          >
            <SkeletonBlock mint className="aspect-[4/3] w-full rounded-xl" />
            <SkeletonBlock className="h-3 w-1/2 rounded-full" />
            <SkeletonBlock className="h-4 w-4/5 rounded-full" />
            <SkeletonBlock mint className="h-5 w-24 rounded-full" />
            <SkeletonBlock mint className="h-9 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Cart skeleton matching 2-column item list + sticky Order Summary sidebar. */
export function CartSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading cart"
      className="mx-auto my-8 max-w-7xl space-y-6 px-4 sm:my-10 sm:px-6 lg:px-8"
    >
      <RegisterActiveSkeleton />
      <span className="sr-only">Loading cart...</span>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-2">
          <SkeletonBlock mint className="h-4 w-32 rounded-full" />
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-8 w-44 rounded-full" />
            <SkeletonBlock mint className="h-6 w-20 rounded-full" />
          </div>
        </div>
        <SkeletonBlock className="h-9 w-28 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-3.5 lg:col-span-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5"
            >
              <SkeletonBlock mint className="size-24 shrink-0 rounded-xl sm:size-28" />
              <div className="flex-1 space-y-3">
                <SkeletonBlock className="h-3 w-1/3 rounded-full" />
                <SkeletonBlock className="h-4 w-3/4 rounded-full" />
                <div className="flex items-center justify-between pt-2">
                  <SkeletonBlock className="h-8 w-28 rounded-full" />
                  <SkeletonBlock mint className="h-5 w-24 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-4">
          <SkeletonBlock className="h-6 w-36 rounded-full" />
          <div className="space-y-2.5 border-b border-gray-100 pb-4">
            <SkeletonBlock className="h-4 w-full rounded-full" />
            <SkeletonBlock className="h-4 w-4/5 rounded-full" />
          </div>
          <SkeletonBlock mint className="h-14 w-full rounded-xl" />
          <SkeletonBlock className="h-14 w-full rounded-xl" />
          <SkeletonBlock mint className="h-11 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Orders history skeleton matching header, filter bar, and structured order cards. */
export function OrdersSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading orders"
      className="mx-auto my-8 max-w-7xl space-y-6 px-4 sm:my-10 sm:px-6 lg:px-8"
    >
      <RegisterActiveSkeleton />
      <span className="sr-only">Loading orders...</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <SkeletonBlock mint className="h-8 w-44 rounded-full" />
            <SkeletonBlock mint className="h-6 w-20 rounded-full" />
          </div>
          <SkeletonBlock className="h-4 w-72 max-w-full rounded-full" />
        </div>
        <SkeletonBlock className="h-14 w-36 rounded-2xl" />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-8 w-20 shrink-0 rounded-full" />
          ))}
        </div>
        <SkeletonBlock className="h-9 w-full rounded-full lg:max-w-xs" />
      </div>

      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <SkeletonBlock mint className="h-6 w-16 rounded-lg" />
                <SkeletonBlock className="h-4 w-36 rounded-full" />
              </div>
              <div className="flex items-center gap-2">
                <SkeletonBlock className="h-6 w-16 rounded-full" />
                <SkeletonBlock mint className="h-6 w-24 rounded-full" />
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <SkeletonBlock mint className="size-14 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-2/3 rounded-full" />
                <SkeletonBlock className="h-3 w-1/3 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Profile hub skeleton matching hero banner, 3 KPI cards, and 2-column hub. */
export function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading profile"
      className="mx-auto my-8 max-w-7xl space-y-6 px-4 sm:my-10 sm:px-6 lg:px-8"
    >
      <RegisterActiveSkeleton />
      <span className="sr-only">Loading profile...</span>

      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-2xs sm:p-8 lg:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <SkeletonBlock mint className="h-5 w-28 rounded-full" />
            <SkeletonBlock className="h-8 w-56 rounded-full" />
            <SkeletonBlock className="h-4 w-64 max-w-full rounded-full" />
          </div>
          <div className="flex gap-2.5">
            <SkeletonBlock mint className="h-10 w-28 rounded-full" />
            <SkeletonBlock className="h-10 w-36 rounded-full" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs"
          >
            <SkeletonBlock mint className="size-12 shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <SkeletonBlock className="h-3 w-24 rounded-full" />
              <SkeletonBlock className="h-6 w-12 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-2xs lg:col-span-8">
          <SkeletonBlock className="h-6 w-40 rounded-full" />
          <SkeletonBlock mint className="h-20 w-full rounded-xl" />
          <SkeletonBlock className="h-20 w-full rounded-xl" />
        </div>
        <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-2xs lg:col-span-4">
          <SkeletonBlock className="h-6 w-36 rounded-full" />
          <SkeletonBlock mint className="h-16 w-full rounded-xl" />
          <SkeletonBlock className="h-16 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
