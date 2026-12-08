import React from "react";
import { CheckCircle2 } from "lucide-react";
import { Logo, LogoMark } from "../Logo/Logo";

interface AuthShellProps {
  badge: string;
  brandTitle: string;
  brandDescription: string;
  highlights: string[];
  formTitle: string;
  formSubtitle: string;
  topSlot?: React.ReactNode;
  children: React.ReactNode;
}

/** Shared split-screen Grabit auth shell for login, register, and recovery pages. */
export default function AuthShell({
  badge,
  brandTitle,
  brandDescription,
  highlights,
  formTitle,
  formSubtitle,
  topSlot,
  children,
}: AuthShellProps) {
  return (
    <div className="mx-auto my-8 max-w-5xl px-4 sm:my-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm lg:grid-cols-12">
        {/* Left: Deep Forest Green Brand Panel */}
        <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#09291A] via-[#0D4F31] to-[#116B43] p-6 text-white sm:p-8 lg:col-span-5 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-12 opacity-[0.07]"
          >
            <LogoMark variant="white" className="size-64" title="" />
          </div>

          <div className="relative z-10">
            <Logo variant="white" className="h-8 w-auto sm:h-9" />

            <span className="mt-6 inline-flex items-center rounded-full bg-[#F8D54B] px-3 py-1 text-[11px] font-bold tracking-wider text-[#09291A] uppercase">
              {badge}
            </span>

            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              {brandTitle}
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-white/80 sm:text-sm">
              {brandDescription}
            </p>
          </div>

          <ul className="relative z-10 mt-6 hidden space-y-2.5 border-t border-white/15 pt-6 text-xs text-white/90 lg:block">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 shrink-0 text-[#F8D54B]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Right: Form Panel */}
        <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
          {topSlot && <div className="mb-6">{topSlot}</div>}

          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              {formTitle}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {formSubtitle}
            </p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
