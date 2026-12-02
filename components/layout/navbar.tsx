"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import CallButton from "@/components/CallButton";
import type { TrendingServiceHighlight } from "@/lib/growth/closed-loop-store";

interface NavbarProps {
  trendingHighlight?: TrendingServiceHighlight | null;
}

const NAV_LINKS = [
  { label: "Services", href: "/services" },
  { label: "Areas", href: "/areas" },
  { label: "Cost Guide", href: "/houston-plumbing-cost-guide" },
  { label: "Guides", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export default function Navbar(props: NavbarProps) {
  void props;
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="container-custom flex h-16 items-center justify-between gap-8">
        {/* Zone 1: Clean single-line Brand Wordmark */}
        <Link
          href="/"
          aria-label="PipeResque Home"
          className="whitespace-nowrap shrink-0 text-lg font-extrabold tracking-tight text-slate-950 transition-colors hover:text-blue-700"
        >
          PipeResque
        </Link>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Main Navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 hover:underline hover:underline-offset-4"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden sm:block">
            <CallButton
              label="877-587-3986"
              placement="navbar_cta"
              variant="compact"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-slate-200 bg-white md:hidden"
        >
          <nav
            aria-label="Mobile Navigation"
            className="container-custom flex flex-col divide-y divide-slate-100 py-3"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium text-slate-800 hover:text-blue-700"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 pb-2">
              <CallButton
                label="Call 877-587-3986"
                placement="mobile_menu_cta"
                variant="primary"
                fullWidth
              />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}