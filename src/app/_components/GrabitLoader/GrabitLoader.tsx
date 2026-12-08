import React from "react";
import { LogoMark } from "../Logo/Logo";

type LoaderSize = "sm" | "md" | "lg";

const SIZE_MAP: Record<
  LoaderSize,
  { outer: string; inner: string; mark: string }
> = {
  sm: { outer: "size-10", inner: "inset-1", mark: "size-4" },
  md: { outer: "size-14", inner: "inset-1.5", mark: "size-6" },
  lg: { outer: "size-18", inner: "inset-2", mark: "size-8" },
};

interface GrabitLoaderProps {
  size?: LoaderSize;
  label?: string;
  fullPage?: boolean;
  className?: string;
}

/** Branded Grabit loader featuring dual green/yellow rings around the "g" monogram. */
export default function GrabitLoader({
  size = "md",
  label,
  fullPage = false,
  className = "",
}: GrabitLoaderProps) {
  const s = SIZE_MAP[size];

  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`.trim()}
    >
      <div className={`relative flex items-center justify-center ${s.outer}`}>
        {/* Outer brand green ring */}
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#EBF4EF] border-t-primary"
        />
        {/* Inner sun-yellow counter-rotating accent arc */}
        <span
          aria-hidden="true"
          className={`absolute animate-[spin_1.4s_linear_infinite_reverse] rounded-full border-2 border-transparent border-b-[#F8D54B] ${s.inner}`}
        />
        {/* Centered Grabit monogram */}
        <LogoMark
          variant="color"
          className={`animate-pulse ${s.mark}`}
          title=""
        />
      </div>

      {label ? (
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );

  if (!fullPage) return spinner;

  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center">
      {spinner}
    </div>
  );
}
