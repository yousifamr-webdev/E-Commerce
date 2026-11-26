import Link from "next/link";
import React from "react";

const SHOP_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
];

const ACCOUNT_LINKS = [
  { href: "/profile", label: "Profile" },
  { href: "/allorders", label: "Orders" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/cart", label: "Cart" },
];

const SUPPORT_LINKS = [
  { href: "#", label: "Help Center" },
  { href: "#", label: "Privacy Policy" },
  { href: "#", label: "Terms & Conditions" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", icon: "fa-brands fa-instagram", href: "#" },
  { label: "Facebook", icon: "fa-brands fa-facebook-f", href: "#" },
  { label: "TikTok", icon: "fa-brands fa-tiktok", href: "#" },
  { label: "X", icon: "fa-brands fa-x-twitter", href: "#" },
  { label: "LinkedIn", icon: "fa-brands fa-linkedin-in", href: "#" },
  { label: "YouTube", icon: "fa-brands fa-youtube", href: "#" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 w-full border-t border-gray-200/80 bg-gray-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span>
                <i className="fa-solid fa-cart-shopping fa-xl text-primary"></i>
              </span>
              <span className="text-xl font-bold tracking-tight text-foreground">
                Fresh<span className="text-primary">cart</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Everyday essentials, fashion, electronics, and top brands —
              curated at fresh prices and delivered straight to your door.
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h2 className="text-xs font-bold tracking-wider text-foreground uppercase">
                Shop
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {SHOP_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold tracking-wider text-foreground uppercase">
                Account
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {ACCOUNT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold tracking-wider text-foreground uppercase">
                Legal &amp; Support
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {SUPPORT_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="transition-colors hover:text-primary"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-gray-200/80 pt-6 sm:flex-row">
          <p className="text-center text-xs text-muted-foreground sm:text-left sm:text-sm">
            © {currentYear}{" "}
            <Link
              href="/"
              className="font-semibold text-foreground transition-colors hover:text-primary"
            >
              Freshcart™
            </Link>
            . All Rights Reserved.{" "}
            <span className="mx-1.5 text-gray-300">|</span>
            Designed by{" "}
            <a
              href="https://yousifamr.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline-offset-4 transition-colors hover:underline"
            >
              Yousif Amr
            </a>
          </p>

          <ul className="flex items-center gap-2">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  aria-label={social.label}
                  className="flex size-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition-colors hover:border-primary/40 hover:bg-secondary hover:text-primary"
                >
                  <i className={`${social.icon} text-xs`}></i>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
