"use client";

import { Phone } from "lucide-react";
import { fireCallTrackingBeacon } from "@/components/CallButton";

export interface StickyMobileCallBarProps {
  serviceSlug?: string;
  areaSlug?: string;
  contextLabel?: string;
}

/**
 * Compact mobile-only bottom call bar (56px height, well below the 15% mobile sticky cap).
 * Zero layout shift (fixed layer) and instant non-blocking sendBeacon + GA4 545324869 tracking.
 */
export default function StickyMobileCallBar({
  serviceSlug,
  areaSlug,
  contextLabel = "24/7 Paid Houston Dispatch",
}: StickyMobileCallBarProps) {
  return (
    <div
      role="region"
      aria-label="Emergency Dispatch Hotline"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800 bg-slate-950/95 px-3 py-2 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <a
        href="tel:+18775873986"
        data-tracked-call="true"
        data-placement="sticky_mobile_bar"
        aria-label="Call 877-587-3986 for 24/7 Houston Emergency Plumbing Dispatch"
        onClick={() =>
          fireCallTrackingBeacon({
            eventType: "sticky_bar_call",
            placement: "sticky_mobile_bar",
            serviceSlug,
            areaSlug,
          })
        }
        className="flex h-11 w-full items-center justify-between gap-3 rounded-lg bg-amber-500 px-4 text-slate-950 transition-colors active:bg-amber-600"
      >
        <span className="truncate text-xs font-semibold text-slate-900">
          {contextLabel}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-sm font-bold tabular-nums text-slate-950">
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          877-587-3986
        </span>
      </a>
    </div>
  );
}
