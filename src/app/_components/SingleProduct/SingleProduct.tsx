"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { Heart, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { ProductType } from "@/types/product.type";
import AddProductToWishlist from "@/api/addToWishlist.api";
import RemoveProductFromWishlist from "@/api/removeFromWishlist.api";
import AddBtn from "../AddBtn/AddBtn";

interface SingleProductProps {
  product: ProductType;
  wishlistIds?: string[];
  setWishlistIds?: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function SingleProduct({
  product,
  wishlistIds,
  setWishlistIds,
}: SingleProductProps) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [localWished, setLocalWished] = useState(false);

  const isControlled = Boolean(wishlistIds && setWishlistIds);
  const isInWishlist = isControlled
    ? wishlistIds!.includes(product.id)
    : localWished;

  const isOutOfStock = product.quantity <= 0;
  const isBestseller =
    !isOutOfStock && typeof product.sold === "number" && product.sold >= 2000;

  async function handleWishAction(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (!session) {
      toast.error("You must be logged in to perform this action.", {
        position: "top-center",
      });
      return;
    }

    setIsLoading(true);
    try {
      if (isInWishlist) {
        if (isControlled && setWishlistIds) {
          setWishlistIds((prev) => prev.filter((id) => id !== product.id));
        } else {
          setLocalWished(false);
        }
        await RemoveProductFromWishlist(product.id);
        toast.success("Product was removed from your wishlist", {
          position: "top-center",
        });
      } else {
        if (isControlled && setWishlistIds) {
          setWishlistIds((prev) => [...prev, product.id]);
        } else {
          setLocalWished(true);
        }
        const res = await AddProductToWishlist(product.id);
        toast.success(res?.message || "Added to wishlist", {
          position: "top-center",
        });
      }
    } catch {
      toast.error("An unexpected error has occurred", {
        position: "top-center",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-2.5 shadow-2xs transition-all duration-300 hover:border-primary/30 hover:shadow-md sm:p-3">
      {/* ---------- IMAGE CONTAINER ---------- */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-50">
        <Link
          href={`/products/${product.id}`}
          className="relative block h-full w-full"
        >
          <Image
            src={product.imageCover}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 17vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
              isOutOfStock ? "opacity-60 grayscale-[30%]" : ""
            }`}
          />
        </Link>

        {/* Status Badge (Top-Left) */}
        {isOutOfStock ? (
          <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-full bg-gray-900/85 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
            Out of stock
          </span>
        ) : isBestseller ? (
          <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-full bg-brand-yellow px-2 py-0.5 text-[10px] font-bold text-brand-yellow-foreground shadow-2xs">
            Bestseller
          </span>
        ) : null}

        {/* Floating Wishlist Button (Top-Right) */}
        <button
          type="button"
          disabled={isLoading}
          onClick={handleWishAction}
          aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-2 top-2 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full border bg-white/90 shadow-xs backdrop-blur-xs transition-all duration-200 hover:scale-105 disabled:cursor-default ${
            isInWishlist
              ? "border-red-200 text-red-500 hover:bg-red-50"
              : "border-gray-100 text-gray-500 hover:border-primary/30 hover:text-primary"
          }`}
        >
          {isLoading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Heart
              className={`size-4 transition-colors ${
                isInWishlist ? "fill-red-500 text-red-500" : ""
              }`}
            />
          )}
        </button>
      </div>

      {/* ---------- CARD BODY ---------- */}
      <div className="mt-2.5 flex flex-1 flex-col">
        {/* Category Pill */}
        <div className="flex items-center justify-between gap-1.5">
          <span className="max-w-full truncate rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-primary">
            {product.category?.name}
          </span>
        </div>

        {/* Brand */}
        {product.brand?.name && (
          <p className="mt-1 truncate text-[11px] font-medium text-muted-foreground">
            {product.brand.name}
          </p>
        )}

        {/* Title */}
        <Link href={`/products/${product.id}`} className="mt-0.5 block">
          <h3 className="line-clamp-2 min-h-[2rem] text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-primary sm:min-h-[2.25rem] sm:text-[13px]">
            {product.title}
          </h3>
        </Link>

        {/* Rating + Review Count */}
        <div className="mt-1.5 flex items-center gap-1 text-[11px]">
          <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-foreground">
            {product.ratingsAverage}
          </span>
          <span className="text-muted-foreground">
            ({product.ratingsQuantity ?? 0})
          </span>
        </div>

        {/* Footer: Price + Compact Cart Button */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="min-w-0 leading-none">
            <span className="text-sm font-bold text-foreground sm:text-[15px]">
              {product.price.toLocaleString()}
            </span>
            <span className="ml-1 text-[10px] font-medium text-muted-foreground">
              EGP
            </span>
          </div>

          <AddBtn id={product.id} variant="icon" disabled={isOutOfStock} />
        </div>
      </div>
    </article>
  );
}
