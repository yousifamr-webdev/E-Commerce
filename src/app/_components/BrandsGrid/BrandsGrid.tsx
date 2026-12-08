"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search, SearchX, X } from "lucide-react";
import { CategoryType } from "@/types/category.type";
import { Button } from "@/components/ui/button";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function BrandsGrid({ brands }: { brands: CategoryType[] }) {
  const [search, setSearch] = useState("");
  const [activeLetter, setActiveLetter] = useState<string>("ALL");

  const sortedBrands = useMemo(
    () => [...brands].sort((a, b) => a.name.localeCompare(b.name)),
    [brands],
  );

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    sortedBrands.forEach((brand) => {
      const first = brand.name.trim().charAt(0).toUpperCase();
      if (first) set.add(first);
    });
    return set;
  }, [sortedBrands]);

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedBrands.filter((brand) => {
      if (q && !brand.name.toLowerCase().includes(q)) return false;
      if (
        activeLetter !== "ALL" &&
        brand.name.trim().charAt(0).toUpperCase() !== activeLetter
      ) {
        return false;
      }
      return true;
    });
  }, [sortedBrands, search, activeLetter]);

  function resetFilters() {
    setSearch("");
    setActiveLetter("ALL");
  }

  return (
    <section className="mx-auto my-10 min-h-[70vh] max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* ---------- HEADER ---------- */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Shop by brand
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore official brands and jump straight into their products.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brands..."
              aria-label="Search brands"
              className="h-10 w-full rounded-full border border-gray-200 bg-white pl-10 pr-9 text-sm text-foreground placeholder:text-gray-400 transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear brand search"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <span className="shrink-0 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary">
            {filteredBrands.length}{" "}
            {filteredBrands.length === 1 ? "brand" : "brands"}
          </span>
        </div>
      </div>

      {/* ---------- A–Z LETTER FILTER BAR ---------- */}
      <div className="no-scrollbar mb-6 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-gray-100 bg-gray-50/70 p-2.5">
        <button
          type="button"
          onClick={() => setActiveLetter("ALL")}
          className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
            activeLetter === "ALL"
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "bg-white text-gray-700 hover:bg-secondary hover:text-primary"
          }`}
        >
          All
        </button>

        {ALPHABET.map((letter) => {
          const hasBrands = availableLetters.has(letter);
          const isActive = activeLetter === letter;
          return (
            <button
              key={letter}
              type="button"
              disabled={!hasBrands}
              onClick={() => setActiveLetter(letter)}
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                isActive
                  ? "cursor-pointer bg-primary text-primary-foreground shadow-2xs"
                  : hasBrands
                    ? "cursor-pointer bg-white text-gray-700 hover:bg-secondary hover:text-primary"
                    : "cursor-not-allowed bg-transparent text-gray-300"
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* ---------- BRANDS GRID (2 / 3 sm / 4 md / 5 lg / 6 xl) ---------- */}
      {filteredBrands.length === 0 ? (
        <div className="my-14 flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <SearchX className="size-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-foreground">
            No brands found
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search or picking another letter.
          </p>
          <Button
            type="button"
            onClick={resetFilters}
            className="mt-5 cursor-pointer rounded-full px-6"
          >
            Show all brands
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filteredBrands.map((brand) => (
            <Link
              key={brand._id}
              href={`/products?brand=${brand._id}&brandName=${encodeURIComponent(
                brand.name,
              )}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                <Image
                  src={brand.image}
                  alt={brand.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 17vw"
                  className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-gray-100 pt-2.5">
                <span className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                  {brand.name}
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-gray-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
