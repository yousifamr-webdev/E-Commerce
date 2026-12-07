"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Banknote,
  Mail,
  Package,
  PackageOpen,
  Phone,
  RefreshCw,
  Search,
  SearchX,
  User,
  X,
} from "lucide-react";
import getAllOrders from "@/api/allOrders.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrderType } from "@/types/order.type";

type StatusFilter = "all" | "paid" | "unpaid" | "delivered" | "pending";

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All orders" },
  { id: "paid", label: "Paid" },
  { id: "unpaid", label: "Unpaid" },
  { id: "delivered", label: "Delivered" },
  { id: "pending", label: "In transit" },
];

const COLLAPSED_ITEM_LIMIT = 3;

/** Order history page with status filters, search, and expandable order cards. */
export default function AllOrders() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>(
    {}
  );

  const fetchOrders = useCallback(async () => {
    if (!session?.id) return;
    setLoading(true);
    setError(null);
    try {
      const fetched = await getAllOrders(session.id);
      setOrders(Array.isArray(fetched) ? fetched : []);
    } catch {
      setError("Unable to load your order history right now.");
    } finally {
      setLoading(false);
    }
  }, [session?.id]);

  useEffect(() => {
    if (status === "loading") return;
    if (status !== "authenticated" || !session?.id) {
      setLoading(false);
      return;
    }
    fetchOrders();
  }, [status, session?.id, fetchOrders]);

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [orders]
  );

  const totalSpent = useMemo(
    () => orders.reduce((sum, order) => sum + (order.totalOrderPrice ?? 0), 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedOrders.filter((order) => {
      if (statusFilter === "paid" && !order.isPaid) return false;
      if (statusFilter === "unpaid" && order.isPaid) return false;
      if (statusFilter === "delivered" && !order.isDelivered) return false;
      if (statusFilter === "pending" && order.isDelivered) return false;

      if (!q) return true;
      const matchesId = String(order.id).toLowerCase().includes(q);
      const matchesItem = order.cartItems.some((item) =>
        item.product?.title?.toLowerCase().includes(q)
      );
      return matchesId || matchesItem;
    });
  }, [sortedOrders, searchQuery, statusFilter]);

  function toggleExpanded(orderId: string) {
    setExpandedOrders((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  }

  if (status === "loading" || loading) {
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
            <Package className="size-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-foreground">
            Couldn&apos;t load your orders
          </h1>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            onClick={fetchOrders}
            className="mt-5 cursor-pointer rounded-full px-6"
          >
            <RefreshCw className="size-4" />
            <span>Try again</span>
          </Button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto my-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <PackageOpen className="size-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            No orders placed yet
          </h1>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            Once you complete a purchase, your order details and delivery
            updates will appear here.
          </p>
          <Button asChild className="mt-6 h-10 rounded-full px-6 text-sm font-semibold">
            <Link href="/products">
              <span>Start shopping</span>
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto my-8 max-w-7xl px-4 sm:my-10 sm:px-6 lg:px-8">
      {/* ---------- PAGE HEADER & SUMMARY ---------- */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Order History
            </h1>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Review past purchases, payment status, and delivery progress.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-2xl border border-gray-100 bg-white px-4 py-2.5 shadow-2xs">
            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Total Spent
            </p>
            <p className="text-base font-bold text-primary">
              {totalSpent.toLocaleString()} EGP
            </p>
          </div>
          <Link
            href="/profile"
            className="hidden items-center gap-1 text-xs font-semibold text-primary hover:underline sm:inline-flex"
          >
            <span>Account hub</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* ---------- SEARCH & STATUS FILTER TOOLBAR ---------- */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          {STATUS_FILTERS.map(({ id, label }) => {
            const active = statusFilter === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setStatusFilter(id)}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-white text-gray-700 hover:bg-secondary hover:text-primary"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order # or item..."
            aria-label="Search orders"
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
      </div>

      {/* ---------- ORDER CARDS ---------- */}
      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <SearchX className="size-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-foreground">
            No matching orders
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Try switching the status filter or clearing your search query.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
            }}
            className="mt-4 h-9 cursor-pointer rounded-full px-5 text-xs font-semibold"
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isExpanded = Boolean(expandedOrders[order._id]);
            const hasOverflow = order.cartItems.length > COLLAPSED_ITEM_LIMIT;
            const visibleItems = isExpanded
              ? order.cartItems
              : order.cartItems.slice(0, COLLAPSED_ITEM_LIMIT);
            const totalUnits = order.cartItems.reduce(
              (sum, item) => sum + item.count,
              0
            );
            const orderDate = new Date(order.createdAt).toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric", year: "numeric" }
            );
            const isCardPayment =
              order.paymentMethodType?.toLowerCase() === "card";

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xs"
              >
                {/* Order Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 bg-gray-50/70 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-lg bg-[#09291A] px-2.5 py-1 font-mono text-xs font-bold text-white">
                      #{order.id}
                    </span>
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {orderDate}
                      </span>
                      <span className="mx-1.5">•</span>
                      <span>
                        {totalUnits} {totalUnits === 1 ? "item" : "items"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className="border-gray-200 bg-white text-foreground capitalize"
                    >
                      {isCardPayment ? (
                        <CreditCard className="size-3" />
                      ) : (
                        <Banknote className="size-3" />
                      )}
                      <span>{order.paymentMethodType}</span>
                    </Badge>

                    <Badge
                      variant={order.isPaid ? "secondary" : "outline"}
                      className={
                        order.isPaid
                          ? "bg-secondary text-primary"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }
                    >
                      {order.isPaid ? "Paid" : "Unpaid"}
                    </Badge>

                    <Badge
                      variant="outline"
                      className={
                        order.isDelivered
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-gray-200 bg-white text-muted-foreground"
                      }
                    >
                      {order.isDelivered ? "Delivered" : "In transit"}
                    </Badge>

                    <span className="ml-1 text-base font-bold text-primary">
                      {order.totalOrderPrice.toLocaleString()} EGP
                    </span>
                  </div>
                </div>

                {/* Recipient Info Strip */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-gray-100 px-5 py-2.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                    <User className="size-3.5 text-primary" />
                    <span>{order.user?.name}</span>
                  </span>
                  {order.user?.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="size-3.5" />
                      <span>{order.user.email}</span>
                    </span>
                  )}
                  {order.user?.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="size-3.5" />
                      <span>{order.user.phone}</span>
                    </span>
                  )}
                </div>

                {/* Line Items */}
                <div className="divide-y divide-gray-100 px-5">
                  {visibleItems.map((item) => (
                    <div
                      key={item._id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3.5">
                        <Link
                          href={`/products/${item.product.id}`}
                          className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50"
                        >
                          <Image
                            src={item.product.imageCover}
                            alt={item.product.title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.product.id}`}
                            className="line-clamp-1 text-sm font-semibold text-foreground transition-colors hover:text-primary"
                          >
                            {item.product.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {[
                              item.product.brand?.name,
                              item.product.category?.name,
                            ]
                              .filter(Boolean)
                              .join(" • ")}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Qty: {item.count} × {item.price.toLocaleString()} EGP
                          </p>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-sm font-bold text-foreground">
                          {(item.count * item.price).toLocaleString()} EGP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Expand / Collapse Footer for Multi-Item Orders */}
                {hasOverflow && (
                  <div className="border-t border-gray-100 bg-gray-50/40 px-5 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleExpanded(order._id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="size-3.5" />
                          <span>Show fewer items</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="size-3.5" />
                          <span>
                            Show all {order.cartItems.length} items (
                            {order.cartItems.length - COLLAPSED_ITEM_LIMIT} more)
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
