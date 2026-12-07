"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  ArrowRight,
  Heart,
  LogOut,
  Package,
  Pencil,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import getAllOrders from "@/api/allOrders.api";
import GetLoggedUserWishlist from "@/api/getUserWishlist.api";
import { LogoMark } from "@/app/_components/Logo/Logo";
import { useCartContext } from "@/context/CartContext";
import { OrderType } from "@/types/order.type";
import AccountDetailsCard from "./_components/AccountDetailsCard";
import ChangePasswordSheet from "./_components/ChangePasswordSheet";
import RecentOrdersCard from "./_components/RecentOrdersCard";
import { getUserInitials } from "./_components/profileUtils";

const QUICK_SHORTCUTS = [
  {
    href: "/allorders",
    label: "Order History",
    description: "View invoices & delivery status",
    icon: Package,
  },
  {
    href: "/wishlist",
    label: "Saved Wishlist",
    description: "Items you want to grab later",
    icon: Heart,
  },
  {
    href: "/cart",
    label: "Shopping Cart",
    description: "Review items ready for checkout",
    icon: ShoppingCart,
  },
  {
    href: "/products",
    label: "Browse Catalog",
    description: "Explore the latest deals",
    icon: ShoppingBag,
  },
];

/** Authenticated user account hub with hero banner, live stats, and settings. */
export default function Profile() {
  const { data: session, status, update } = useSession();
  const { numberOfCartItem } = useCartContext();

  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [activityLoading, setActivityLoading] = useState(true);

  function logout() {
    signOut({ callbackUrl: "/login" });
  }

  useEffect(() => {
    if (status !== "authenticated" || !session?.id) {
      if (status !== "loading") setActivityLoading(false);
      return;
    }

    let cancelled = false;

    async function loadActivity() {
      setActivityLoading(true);
      try {
        const [ordersResult, wishlistResult] = await Promise.allSettled([
          getAllOrders(session!.id),
          GetLoggedUserWishlist(),
        ]);

        if (cancelled) return;

        if (
          ordersResult.status === "fulfilled" &&
          Array.isArray(ordersResult.value)
        ) {
          setOrders(ordersResult.value);
        }

        if (
          wishlistResult.status === "fulfilled" &&
          wishlistResult.value?.status === "success" &&
          Array.isArray(wishlistResult.value.data)
        ) {
          setWishlistCount(wishlistResult.value.data.length);
        }
      } finally {
        if (!cancelled) setActivityLoading(false);
      }
    }

    loadActivity();
    return () => {
      cancelled = true;
    };
  }, [status, session]);

  const latestPhone = useMemo(() => {
    const sorted = [...orders].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return sorted.find((o) => o.user?.phone)?.user.phone ?? "";
  }, [orders]);

  if (status === "loading") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="loader" />
      </div>
    );
  }

  const userName = session?.user?.name ?? "Shopper";
  const userEmail = session?.user?.email ?? "";
  const userRole = session?.user?.role ?? "user";
  const firstName = userName.trim().split(/\s+/)[0] || "Shopper";
  const initials = getUserInitials(userName);

  const stats = [
    {
      label: "Total Orders",
      value: activityLoading ? "—" : String(orders.length),
      hint: "View order history",
      href: "/allorders",
      icon: Package,
    },
    {
      label: "Wishlist Items",
      value: activityLoading ? "—" : String(wishlistCount),
      hint: "Saved for later",
      href: "/wishlist",
      icon: Heart,
    },
    {
      label: "Cart Items",
      value: String(numberOfCartItem),
      hint: "Ready for checkout",
      href: "/cart",
      icon: ShoppingCart,
    },
  ];

  function handleHeroEditClick() {
    setIsEditingInfo(true);
    document
      .getElementById("account-details")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto my-8 max-w-7xl space-y-6 px-4 sm:my-10 sm:px-6 lg:px-8">
      {/* ---------- HERO BANNER ---------- */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#09291A] via-[#0D4F31] to-[#116B43] p-6 text-white shadow-sm sm:p-8 lg:p-10">
        {/* Decorative background watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-10 opacity-[0.07]"
        >
          <LogoMark variant="white" className="size-64 sm:size-72" title="" />
        </div>

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#F8D54B] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#09291A] uppercase">
                  Grabit Member
                </span>
                <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white/90 capitalize backdrop-blur-xs">
                  {userRole}
                </span>
              </div>

              <h1 className="mt-2 truncate text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back, {firstName}
              </h1>
              <p className="mt-1 truncate text-xs text-white/80 sm:text-sm">
                {userName}
                {userEmail ? ` • ${userEmail}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleHeroEditClick}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#F8D54B] px-5 text-xs font-bold text-[#09291A] shadow-xs transition-all hover:brightness-95 active:scale-[0.98] sm:text-sm"
            >
              <Pencil className="size-3.5" />
              <span>Edit Profile</span>
            </button>

        
          </div>
        </div>
      </section>

      {/* ---------- LIVE STATS STRIP ---------- */}
      <section
        aria-label="Account summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {stats.map(({ label, value, hint, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs transition-all hover:border-primary/35 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {label}
                </p>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-foreground">
                  {value}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-primary">
                  {hint}
                </p>
              </div>
            </div>

            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </section>

      {/* ---------- 2-COLUMN ACCOUNT HUB ---------- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          <AccountDetailsCard
            name={userName}
            email={userEmail}
            phone={latestPhone}
            role={userRole}
            isEditing={isEditingInfo}
            onEditingChange={setIsEditingInfo}
            onProfileUpdated={async (freshUser) => {
              await update({ user: freshUser });
            }}
          />

          <RecentOrdersCard orders={orders} loading={activityLoading} />
        </div>

        {/* Side Column */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Security & Password Card */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h2 className="text-base font-bold tracking-tight text-foreground">
                  Security &amp; Password
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Keep your account protected by updating your password
                  periodically.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 text-xs text-muted-foreground">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">Password</span>
                <span className="font-mono tracking-widest text-muted-foreground">
                  ••••••••••
                </span>
              </div>
              <p className="mt-1 text-[11px]">
                Changing your password signs you out of active sessions.
              </p>
            </div>

            <div className="mt-4">
              <ChangePasswordSheet onPasswordChanged={logout} />
            </div>
          </section>

          {/* Quick Shortcuts Card */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="text-base font-bold tracking-tight text-foreground">
              Quick Shortcuts
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Jump directly to your Grabit pages.
            </p>

            <ul className="mt-4 space-y-2">
              {QUICK_SHORTCUTS.map(
                ({ href, label, description, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="group flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/60 px-3.5 py-3 transition-all hover:border-primary/30 hover:bg-secondary/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-muted-foreground shadow-2xs transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                          <Icon className="size-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-foreground group-hover:text-primary">
                            {label}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {description}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                )
              )}
            </ul>

            <button
              type="button"
              onClick={logout}
              className="mt-4 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-200 bg-white text-xs font-semibold text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="size-3.5" />
              <span>Sign out of Grabit</span>
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
