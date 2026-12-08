"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";

interface LoadingContextType {
  isLoading: boolean;
  registerLoad: () => () => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

/** Tracks route transitions and mounted page skeletons to trigger Navbar shimmer. */
export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [activeCount, setActiveCount] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const registerLoad = useCallback(() => {
    setActiveCount((c) => c + 1);
    return () => {
      setActiveCount((c) => Math.max(0, c - 1));
    };
  }, []);

  // Clear navigation shimmer once the destination pathname mounts
  useEffect(() => {
    setIsNavigating(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [pathname]);

  // Detect internal link clicks to start Navbar wordmark shimmer immediately
  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        if (nextUrl.pathname === window.location.pathname) return;

        setIsNavigating(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setIsNavigating(false), 6000);
      } catch {
        // Ignore malformed URLs
      }
    }

    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const isLoading = isNavigating || activeCount > 0;

  return (
    <LoadingContext.Provider value={{ isLoading, registerLoad }}>
      {children}
    </LoadingContext.Provider>
  );
}

/** Returns current global page/skeleton loading state. */
export function useLoadingContext() {
  return useContext(LoadingContext);
}

/** Zero-UI marker component that keeps Navbar shimmer active while a skeleton is mounted. */
export function RegisterActiveSkeleton() {
  const ctx = useLoadingContext();
  const registerLoad = ctx?.registerLoad;

  useEffect(() => {
    if (!registerLoad) return;
    return registerLoad();
  }, [registerLoad]);

  return null;
}
