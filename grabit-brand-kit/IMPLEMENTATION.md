# Grabit brand kit — implementation guide

Drop-in for the existing Next.js (App Router) project. Paths below match the repo.

## 1. Copy files
| From kit | To project |
|---|---|
| `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `opengraph-image.png`, `twitter-image.png`, `manifest.webmanifest` | `src/app/` (replace any existing `favicon.ico`) |
| `src/app/_components/Logo/Logo.tsx` | `src/app/_components/Logo/Logo.tsx` |
| `public/brand/*` | `public/brand/` |
| `brand-assets/` | keep anywhere (design reference, not imported by the app) |

Next.js picks up `icon.svg`, `favicon.ico`, `apple-icon.png`, `opengraph-image.png`, `twitter-image.png` and `manifest.webmanifest` automatically from `src/app/`. No `<link>` tags needed.

## 2. Navbar — `src/app/_components/Navbar/Navbar.tsx`
Add: `import { Logo } from "../Logo/Logo";`

Replace the entire logo `<Link href="/" ...>` block (the FontAwesome cart `<i className="fa-solid fa-cart-shopping ...">` plus the `Fresh<span>cart</span>` text) with:

```tsx
<Link href="/" aria-label="Grabit home" className="flex shrink-0 items-center">
  <Logo className="h-9 w-auto sm:h-10" />
</Link>
```
Keep the logo at least 28px tall on small screens.

## 3. Footer — `src/app/_components/Footer/Footer.tsx`
Add the same import. In the "Brand Column", replace the cart icon + `Fresh<span>cart</span>` with:

```tsx
<Link href="/" aria-label="Grabit home" className="inline-flex items-center">
  <Logo className="h-9 w-auto" />
</Link>
```
Change the copyright text `Freshcart™` to `Grabit™`.

## 4. Metadata — `src/app/layout.tsx`
```tsx
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Grabit", template: "%s | Grabit" },
  applicationName: "Grabit",
  description: "Shop fashion, electronics, home, books and more in one place.",
};

export const viewport: Viewport = { themeColor: "#116B43" };
```

## 5. Clean up
- Search the whole project (case-insensitive) for `freshcart` / `fresh cart` and rename to `Grabit` (page titles, alt text, README, package name, emails, etc.).
- Do NOT remove FontAwesome: it is still used for spinners and social icons.
- Run `npm run build` and confirm no errors. Check the tab icon, the navbar, the footer, and a mobile viewport.

## 6. Optional: dark mode
If the site's dark theme is used, swap variants:
```tsx
<Logo className="h-9 w-auto dark:hidden" />
<Logo variant="white" className="hidden h-9 w-auto dark:block" />
```
