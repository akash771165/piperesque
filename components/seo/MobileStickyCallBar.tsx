"use client";

import { Phone } from "lucide-react";
import { fireCallTrackingBeacon } from "@/components/CallButton";

export interface MobileStickyCallBarProps {
  serviceSlug?: string;
  areaSlug?: string;
  label?: string;
}

/**
 * Fixed bottom mobile-only bar (md:hidden) with single-tap tel:+18775873986 CTA
 * for immediate Pay-Per-Call conversion without blocking desktop layouts.
 */
export default function MobileStickyCallBar({
  serviceSlug,
  areaSlug,
  label = "24/7 Houston Dispatch — Call (877) 587-3986",
}: MobileStickyCallBarProps) {
  return (
    <div
      role="region"
      aria-label="24/7 Houston Emergency Plumbing Call Bar"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800 bg-slate-950/95 px-3 py-2 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <a
        href="tel:+18775873986"
        data-tracked-call="true"
        data-event="phone_click_mobile_sticky"
        data-placement="mobile_sticky_call_bar"
        aria-label="24/7 Houston Dispatch — Call (877) 587-3986"
        onClick={() =>
          fireCallTrackingBeacon({
            eventType: "sticky_bar_call",
            placement: "mobile_sticky_call_bar",
            serviceSlug,
            areaSlug,
          })
        }
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20 transition-colors active:bg-amber-600"
      >
        <Phone className="h-4 w-4 shrink-0 fill-slate-950" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </a>
    </div>
  );
}
