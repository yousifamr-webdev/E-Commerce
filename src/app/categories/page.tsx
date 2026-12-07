import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import getAllCategories from "@/api/allCategories.api";
import { CategoryType } from "@/types/category.type";

export const dynamic = "force-dynamic";

export default async function Categories() {
  const res = await getAllCategories();
  const categories: CategoryType[] = Array.isArray(res?.data) ? res.data : [];

  return (
    <section className="mx-auto my-10 min-h-[70vh] max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* ---------- HEADER ---------- */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Shop by category
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse all collections and jump straight into filtered products.
          </p>
        </div>

        <span className="rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary">
          {categories.length}{" "}
          {categories.length === 1 ? "category" : "categories"}
        </span>
      </div>

      {/* ---------- CATEGORIES GRID (2 / 3 sm / 4 md / 5 lg) ---------- */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
        {categories.map((category) => (
          <Link
            key={category._id}
            href={`/products?category=${category._id}&categoryName=${encodeURIComponent(
              category.name,
            )}`}
            className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-gray-100 bg-gray-100 shadow-2xs transition-all duration-300 hover:border-primary/40 hover:shadow-lg"
          >
            <Image
              src={category.image}
              alt={category.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Bottom Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#09291A]/90 via-[#09291A]/35 to-transparent transition-opacity duration-300 group-hover:from-[#09291A]/95" />

            {/* Card Text + Hover Cue */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-4">
              <h2 className="line-clamp-2 text-base font-bold leading-snug text-white sm:text-lg">
                {category.name}
              </h2>
              <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-yellow opacity-90 transition-all duration-300 group-hover:gap-2 group-hover:opacity-100">
                <span>Explore</span>
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
