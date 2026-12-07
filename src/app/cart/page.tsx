"use client";

import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import clearCart from "@/CartActions/clearCartItem.action";
import getLoggedUserCart from "@/CartActions/getUserCart.action";
import RemoveItemFromCart from "@/CartActions/removeCartItem.action";
import UpdateCartQuantity from "@/CartActions/updateCartQuantity.action";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { CartContext } from "@/context/CartContext";
import { CartProductType } from "@/types/cartProduct.type";

type PaymentMethod = "cash" | "online";

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: typeof Banknote;
}[] = [
  {
    id: "online",
    title: "Credit / Debit Card",
    subtitle: "Pay securely online via card",
    icon: CreditCard,
  },
  {
    id: "cash",
    title: "Cash on Delivery (COD)",
    subtitle: "Pay when your order arrives",
    icon: Banknote,
  },
];

/** Shopping cart page with quantity steppers, clear confirmation, and sticky Order Summary. */
export default function Cart() {
  const [products, setProducts] = useState<CartProductType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);
  const [cartId, setCartId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("online");

  const context = useContext(CartContext);
  if (!context) throw new Error("CartContext is undefined");
  const { setnumberOfCartItem } = context;

  const syncCartFromPayload = useCallback(
    (res: {
      cartId?: string;
      data?: { products?: CartProductType[]; totalCartPrice?: number };
    }) => {
      const nextProducts = Array.isArray(res?.data?.products)
        ? res.data.products
        : [];
      setProducts(nextProducts);
      setTotalPrice(Number(res?.data?.totalCartPrice ?? 0));
      if (res?.cartId) setCartId(res.cartId);
      const totalCount = nextProducts.reduce((sum, item) => sum + item.count, 0);
      setnumberOfCartItem(totalCount);
    },
    [setnumberOfCartItem]
  );

  const loadCart = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getLoggedUserCart();
      if (res?.status === "success") {
        syncCartFromPayload(res);
      } else if (res?.statusMsg === "fail") {
        setProducts([]);
        setTotalPrice(0);
        setCartId("");
        setnumberOfCartItem(0);
      } else {
        setError(res?.message || "Couldn't load your cart.");
      }
    } catch {
      setError("Unable to load your cart right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [setnumberOfCartItem, syncCartFromPayload]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const totalItemsCount = useMemo(
    () => products.reduce((sum, item) => sum + item.count, 0),
    [products]
  );

  const isBusy = pendingItemId !== null || clearing;

  async function handleRemoveProduct(productId: string) {
    setPendingItemId(productId);
    try {
      const res = await RemoveItemFromCart(productId);
      if (res?.status === "success") {
        syncCartFromPayload(res);
        toast.success("Item removed from cart", { position: "top-center" });
      } else {
        toast.error("Couldn't remove item", { position: "top-center" });
      }
    } catch {
      toast.error("Couldn't remove item", { position: "top-center" });
    } finally {
      setPendingItemId(null);
    }
  }

  async function handleUpdateQuantity(productId: string, nextCount: number) {
    if (nextCount < 1) {
      await handleRemoveProduct(productId);
      return;
    }

    setPendingItemId(productId);
    try {
      const res = await UpdateCartQuantity(productId, nextCount);
      if (res?.status === "success") {
        syncCartFromPayload(res);
        toast.success("Quantity updated", { position: "top-center" });
      } else {
        toast.error("Failed to update quantity", { position: "top-center" });
      }
    } catch {
      toast.error("Failed to update quantity", { position: "top-center" });
    } finally {
      setPendingItemId(null);
    }
  }

  async function handleClearCart() {
    setClearing(true);
    try {
      const res = await clearCart();
      if (res?.message === "success") {
        setProducts([]);
        setTotalPrice(0);
        setCartId("");
        setnumberOfCartItem(0);
        toast.success("Cart cleared", { position: "top-center" });
      } else {
        toast.error("Failed to clear cart", { position: "top-center" });
      }
    } catch {
      toast.error("Failed to clear cart", { position: "top-center" });
    } finally {
      setClearing(false);
    }
  }

  if (isLoading) {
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
            <ShoppingCart className="size-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-foreground">
            Couldn&apos;t load your cart
          </h1>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            onClick={loadCart}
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
            <ShoppingBag className="size-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Your cart is empty
          </h1>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            Looks like you haven&apos;t added anything to your cart yet. Explore
            fresh deals across our catalog.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild className="h-10 rounded-full px-6 text-sm font-semibold">
              <Link href="/products">
                <span>Browse products</span>
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-full px-5 text-sm font-semibold"
            >
              <Link href="/wishlist">View wishlist</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const checkoutHref =
    paymentMethod === "cash"
      ? `/checkout/cashPayment/${cartId}`
      : `/checkout/onlinePayment/${cartId}`;

  return (
    <div className="mx-auto my-8 max-w-7xl px-4 sm:my-10 sm:px-6 lg:px-8">
      {/* ---------- PAGE HEADER ---------- */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            <span>Continue shopping</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Shopping Cart
            </h1>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"}
            </span>
          </div>
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              className="h-9 cursor-pointer rounded-full border-red-200 px-4 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="size-3.5" />
              <span>Clear cart</span>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Clear your shopping cart?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove all {totalItemsCount}{" "}
                {totalItemsCount === 1 ? "item" : "items"} from your cart. This
                action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="cursor-pointer rounded-full">
                Keep items
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleClearCart}
                className="cursor-pointer rounded-full bg-red-600 text-white hover:bg-red-700"
              >
                {clearing ? "Clearing..." : "Yes, clear cart"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* ---------- 2-COLUMN SPLIT: ITEMS + STICKY SUMMARY ---------- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Cart Items */}
        <div className="space-y-3.5 lg:col-span-8">
          {products.map((item) => {
            const productId = item.product.id;
            const isItemPending = pendingItemId === productId;
            const lineSubtotal = item.price * item.count;

            return (
              <article
                key={item._id}
                className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-2xs transition-colors hover:border-primary/20 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  href={`/products/${productId}`}
                  className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 sm:w-28"
                >
                  <Image
                    src={item.product.imageCover}
                    alt={item.product.title}
                    fill
                    sizes="(max-width: 640px) 96px, 112px"
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
                        {[item.product.brand?.name, item.product.category?.name]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                      <Link
                        href={`/products/${productId}`}
                        className="mt-0.5 line-clamp-2 text-sm font-bold text-foreground transition-colors hover:text-primary sm:text-base"
                      >
                        {item.product.title}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.price.toLocaleString()} EGP each
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemoveProduct(productId)}
                      aria-label={`Remove ${item.product.title}`}
                      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
                    {/* Quantity Stepper */}
                    <div className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50/70 p-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleUpdateQuantity(productId, item.count - 1)
                        }
                        aria-label="Decrease quantity"
                        className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-white text-foreground shadow-2xs transition-colors hover:bg-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Minus className="size-3.5" />
                      </button>

                      <span className="flex min-w-8 items-center justify-center text-xs font-bold text-foreground">
                        {isItemPending ? (
                          <Loader2 className="size-3.5 animate-spin text-primary" />
                        ) : (
                          item.count
                        )}
                      </span>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleUpdateQuantity(productId, item.count + 1)
                        }
                        aria-label="Increase quantity"
                        className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-white text-foreground shadow-2xs transition-colors hover:bg-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>

                    {/* Line Subtotal */}
                    <div className="text-right">
                      <span className="text-[11px] text-muted-foreground">
                        Subtotal
                      </span>
                      <p className="text-base font-bold text-primary">
                        {lineSubtotal.toLocaleString()} EGP
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Order Summary
          </h2>

          <dl className="mt-4 space-y-2.5 border-b border-gray-100 pb-4 text-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <dt>
                Subtotal ({totalItemsCount}{" "}
                {totalItemsCount === 1 ? "item" : "items"})
              </dt>
              <dd className="font-semibold text-foreground">
                {totalPrice.toLocaleString()} EGP
              </dd>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <dt>Shipping</dt>
              <dd className="text-xs font-medium text-primary">
                Calculated at checkout
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-bold text-foreground">
              Estimated Total
            </span>
            <span className="text-xl font-bold text-primary">
              {totalPrice.toLocaleString()} EGP
            </span>
          </div>

          {/* Inline Payment Method Selector */}
          <div className="mt-5">
            <p className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Payment Method
            </p>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map(({ id, title, subtitle, icon: Icon }) => {
                const selected = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    aria-pressed={selected}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? "border-primary bg-secondary/70 ring-1 ring-primary/20"
                        : "border-gray-200 bg-white hover:border-primary/40"
                    }`}
                  >
                    <div
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                        selected
                          ? "bg-primary text-primary-foreground"
                          : "bg-gray-100 text-muted-foreground"
                      }`}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-foreground">
                        {title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {subtitle}
                      </p>
                    </div>
                    <span
                      className={`size-4 shrink-0 rounded-full border-2 ${
                        selected
                          ? "border-primary bg-primary shadow-[inset_0_0_0_3px_white]"
                          : "border-gray-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            asChild
            disabled={!cartId || isBusy}
            className="mt-5 h-11 w-full rounded-full text-sm font-semibold"
          >
            <Link href={checkoutHref}>
              <span>Proceed to Checkout</span>
              <ArrowRight className="size-4" />
            </Link>
          </Button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            <span>Secure checkout &amp; verified Grabit orders</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
