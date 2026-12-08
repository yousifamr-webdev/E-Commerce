"use client";

import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Heart,
  Loader2,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { CartContext } from "@/context/CartContext";
import { useLoadingContext } from "@/context/LoadingContext";
import getProducts from "@/api/products.api";
import GetLoggedUserWishlist from "@/api/getUserWishlist.api";
import { ProductType } from "@/types/product.type";
import UserMenu from "../UserMenu/UserMenu";
import { Logo } from "../Logo/Logo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
];

export default function Navbar() {
  const context = useContext(CartContext);
  if (!context) throw new Error("CartContext is undefined");
  const { numberOfCartItem } = context;
  const loadingCtx = useLoadingContext();
  const isPageLoading = Boolean(loadingCtx?.isLoading);

  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  // Close mobile menu and search dropdown on route change
  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  // Fetch wishlist count when authenticated
  useEffect(() => {
    if (status !== "authenticated") {
      setWishlistCount(0);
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
          setWishlistCount(res.data.length);
        }
      } catch {
        // Ignore transient wishlist fetch errors in navbar
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, pathname]);

  // Close autocomplete when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const inDesktop = desktopSearchRef.current?.contains(target);
      const inMobile = mobileSearchRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function ensureCatalogLoaded() {
    if (catalogLoaded || catalogLoading) return;
    setCatalogLoading(true);
    try {
      const data = await getProducts("?limit=100");
      if (Array.isArray(data)) {
        setCatalog(data);
        setCatalogLoaded(true);
      }
    } catch {
      // Allow retry on next focus
    } finally {
      setCatalogLoading(false);
    }
  }

  const matchedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return catalog.filter((product) => {
      const title = product.title?.toLowerCase() ?? "";
      const brand = product.brand?.name?.toLowerCase() ?? "";
      const category = product.category?.name?.toLowerCase() ?? "";
      return title.includes(q) || brand.includes(q) || category.includes(q);
    });
  }, [catalog, searchQuery]);

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = searchQuery.trim();
    setDropdownOpen(false);
    setMobileOpen(false);
    if (q) {
      router.push(`/products?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/products");
    }
  }

  function handleSearchInputChange(value: string) {
    setSearchQuery(value);
    setDropdownOpen(true);
    if (!catalogLoaded) {
      ensureCatalogLoaded();
    }
  }

  function logout() {
    signOut({ callbackUrl: "/login" });
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const navLinkClass = (href: string) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
      isActive(href)
        ? "bg-secondary text-primary font-semibold"
        : "text-gray-600 hover:bg-gray-100 hover:text-primary"
    }`;

  const renderSearchResults = () => {
    const q = searchQuery.trim();
    if (!dropdownOpen || !q) return null;

    const previewItems = matchedProducts.slice(0, 6);

    return (
      <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-white shadow-xl">
        {catalogLoading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>Searching products...</span>
          </div>
        ) : previewItems.length === 0 ? (
          <div className="px-4 py-5 text-center text-sm text-muted-foreground">
            No matches found for &ldquo;{q}&rdquo;
          </div>
        ) : (
          <>
            <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
              {previewItems.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/products/${product.id}`}
                    onClick={() => {
                      setDropdownOpen(false);
                      setMobileOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-secondary/60"
                  >
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                      <Image
                        src={product.imageCover}
                        alt={product.title}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {product.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[product.brand?.name, product.category?.name]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-primary">
                      {product.price} EGP
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false);
                setMobileOpen(false);
                router.push(`/products?q=${encodeURIComponent(q)}`);
              }}
              className="w-full cursor-pointer border-t border-gray-100 bg-gray-50 px-4 py-2.5 text-center text-xs font-semibold text-primary transition-colors hover:bg-secondary"
            >
              View all {matchedProducts.length} results for &ldquo;{q}&rdquo;
            </button>
          </>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          {/* ---------- LEFT: Logo & Nav Links ---------- */}
          <div className="flex items-center gap-6">
            <Link
              href="/"
              aria-label="Grabit home"
              aria-busy={isPageLoading}
              className={`relative flex shrink-0 items-center overflow-hidden rounded-lg ${
                isPageLoading ? "logo-shimmer" : ""
              }`}
            >
              <Logo className="h-9 w-auto sm:h-10" />
            </Link>

            <nav aria-label="Main navigation" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={navLinkClass(link.href)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* ---------- CENTER: Desktop Search ---------- */}
          <div
            ref={desktopSearchRef}
            className="relative hidden max-w-md flex-1 lg:block"
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  ensureCatalogLoaded();
                  if (searchQuery.trim()) setDropdownOpen(true);
                }}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                placeholder="Search products, brands..."
                aria-label="Search products, brands, and categories"
                className="h-10 w-full rounded-full border border-transparent bg-gray-100/90 pl-10 pr-9 text-sm text-foreground placeholder:text-gray-400 transition-all focus:border-primary/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setDropdownOpen(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </form>
            {renderSearchResults()}
          </div>

          {/* ---------- RIGHT: Actions & Mobile Toggle ---------- */}
          <div className="flex items-center gap-2.5">
            {/* Desktop Auth / Logged-In Controls */}
            <div className="hidden items-center gap-2.5 lg:flex">
              {!session ? (
                <>
                  <Link
                    href="/login"
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isActive("/login")
                        ? "bg-secondary text-primary"
                        : "text-foreground hover:text-primary"
                    }`}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/wishlist"
                    aria-label="Wishlist"
                    className={`relative flex size-10 items-center justify-center rounded-full border transition-colors ${
                      isActive("/wishlist")
                        ? "border-primary bg-secondary text-primary"
                        : "border-gray-200 bg-white text-gray-700 hover:border-primary/40 hover:bg-secondary/60 hover:text-primary"
                    }`}
                  >
                    <Heart className="size-[18px]" />
                    {wishlistCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-none text-primary-foreground">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/cart"
                    aria-label="Cart"
                    className={`relative flex size-10 items-center justify-center rounded-full border transition-colors ${
                      isActive("/cart")
                        ? "border-primary bg-secondary text-primary"
                        : "border-gray-200 bg-white text-gray-700 hover:border-primary/40 hover:bg-secondary/60 hover:text-primary"
                    }`}
                  >
                    <ShoppingCart className="size-[18px]" />
                    {numberOfCartItem > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-none text-primary-foreground">
                        {numberOfCartItem}
                      </span>
                    )}
                  </Link>

                  <UserMenu name={session.user?.name} />

                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Sign out"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <LogOut className="size-4" />
                    <span>SignOut</span>
                  </button>
                </>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 text-gray-700 transition-colors hover:border-primary/40 hover:bg-secondary/60 hover:text-primary lg:hidden"
            >
              {mobileOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ---------- MOBILE SLIDE-DOWN MENU ---------- */}
      <div
        className={`overflow-hidden border-t border-gray-100 bg-white transition-all duration-300 ease-in-out lg:hidden ${
          mobileOpen
            ? "max-h-[680px] opacity-100"
            : "max-h-0 border-t-0 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6">
          {/* Mobile Search (inside mobile menu) */}
          <div ref={mobileSearchRef} className="relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  ensureCatalogLoaded();
                  if (searchQuery.trim()) setDropdownOpen(true);
                }}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                placeholder="Search products, brands..."
                aria-label="Search products, brands, and categories"
                className="h-10 w-full rounded-full border border-transparent bg-gray-100 pl-10 pr-9 text-sm text-foreground placeholder:text-gray-400 transition-all focus:border-primary/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setDropdownOpen(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </form>
            {renderSearchResults()}
          </div>

          {/* Mobile Nav Links */}
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-secondary font-semibold text-primary"
                      : "text-gray-700 hover:bg-gray-50 hover:text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="border-t border-gray-100 pt-4">
            {!session ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  className="flex h-10 items-center justify-center rounded-full border border-gray-200 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/50 hover:text-primary"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="flex h-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Register
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-sm font-semibold text-foreground">
                    {session.user?.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/wishlist"
                      aria-label="Wishlist"
                      className="relative flex size-9 items-center justify-center rounded-full border border-gray-200 text-gray-700 hover:border-primary/40 hover:text-primary"
                    >
                      <Heart className="size-4" />
                      {wishlistCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/cart"
                      aria-label="Cart"
                      className="relative flex size-9 items-center justify-center rounded-full border border-gray-200 text-gray-700 hover:border-primary/40 hover:text-primary"
                    >
                      <ShoppingCart className="size-4" />
                      {numberOfCartItem > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                          {numberOfCartItem}
                        </span>
                      )}
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/profile"
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                      isActive("/profile")
                        ? "bg-secondary text-primary"
                        : "bg-gray-100 text-gray-700 hover:text-primary"
                    }`}
                  >
                    Profile
                  </Link>
                  <Link
                    href="/allorders"
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                      isActive("/allorders")
                        ? "bg-secondary text-primary"
                        : "bg-gray-100 text-gray-700 hover:text-primary"
                    }`}
                  >
                    Orders
                  </Link>
                  <Link
                    href="/wishlist"
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                      isActive("/wishlist")
                        ? "bg-secondary text-primary"
                        : "bg-gray-100 text-gray-700 hover:text-primary"
                    }`}
                  >
                    Wishlist
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={logout}
                  className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-200 text-sm font-medium text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut className="size-4" />
                  <span>SignOut</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
