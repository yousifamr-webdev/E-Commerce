import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./_components/Navbar/Navbar";
import "../../node_modules/@fortawesome/fontawesome-free/css/all.min.css";
import { Toaster } from "@/components/ui/sonner";
import MySessionProvider from "./MySessionProvider/MySessionProvider";
import CartContextProvider from "@/context/CartContext";
import { LoadingProvider } from "@/context/LoadingContext";
import Footer from "./_components/Footer/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Grabit", template: "%s | Grabit" },
  applicationName: "Grabit",
  description: "Shop fashion, electronics, home, books and more in one place.",
};

export const viewport: Viewport = { themeColor: "#116B43" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
      >
        <MySessionProvider>
          <CartContextProvider>
            <LoadingProvider>
              <Navbar />
              <main className="flex-grow">{children}</main>

              <Toaster />
              <Footer />
            </LoadingProvider>
          </CartContextProvider>
        </MySessionProvider>
      </body>
    </html>
  );
}
