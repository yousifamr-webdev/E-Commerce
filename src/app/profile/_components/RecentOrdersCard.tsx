"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Package, PackageOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrderType } from "@/types/order.type";

interface RecentOrdersCardProps {
  orders: OrderType[];
  loading: boolean;
}

/** Displays up to 3 recent orders with item thumbnails and status badges. */
export default function RecentOrdersCard({
  orders,
  loading,
}: RecentOrdersCardProps) {
  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 3);

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Recent Orders
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Track your latest purchases and delivery status.
          </p>
        </div>

        <Link
          href="/allorders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:underline"
        >
          <span>View all orders</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-xl border border-gray-100 bg-gray-100/80"
            />
          ))}
        </div>
      ) : recentOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-10 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
            <PackageOpen className="size-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-foreground">
            No orders placed yet
          </h3>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            When you place an order, its status and items will appear right
            here.
          </p>
          <Button asChild className="mt-4 h-9 rounded-full px-5 text-xs font-semibold">
            <Link href="/products">Start shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {recentOrders.map((order) => {
            const totalItems = order.cartItems.reduce(
              (acc, item) => acc + item.count,
              0
            );
            const orderDate = new Date(order.createdAt).toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric", year: "numeric" }
            );
            const previewItems = order.cartItems.slice(0, 3);
            const extraCount = order.cartItems.length - previewItems.length;

            return (
              <Link
                key={order._id}
                href="/allorders"
                className="group flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-50/60 p-4 transition-all hover:border-primary/30 hover:bg-secondary/35 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5">
                  {/* Overlapping / mini product thumbnails */}
                  <div className="flex shrink-0 -space-x-2">
                    {previewItems.map((item) => (
                      <div
                        key={item._id}
                        className="relative size-11 overflow-hidden rounded-lg border-2 border-white bg-white shadow-2xs"
                      >
                        <Image
                          src={item.product.imageCover}
                          alt={item.product.title}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                    {extraCount > 0 && (
                      <div className="flex size-11 items-center justify-center rounded-lg border-2 border-white bg-secondary text-xs font-bold text-primary shadow-2xs">
                        +{extraCount}
                      </div>
                    )}
                    {previewItems.length === 0 && (
                      <div className="flex size-11 items-center justify-center rounded-lg border border-gray-200 bg-white text-muted-foreground">
                        <Package className="size-4" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-foreground">
                        Order #{order.id}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        • {orderDate}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {totalItems} {totalItems === 1 ? "item" : "items"} •{" "}
                      <span className="capitalize">
                        {order.paymentMethodType}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span className="text-sm font-bold text-primary">
                    {order.totalOrderPrice.toLocaleString()} EGP
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant={order.isPaid ? "secondary" : "outline"}
                      className={
                        order.isPaid
                          ? "bg-secondary text-primary"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }
                    >
                      {order.isPaid ? "Paid" : "Pending"}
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
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
