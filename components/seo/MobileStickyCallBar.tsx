"use client";

import { Phone } from "lucide-react";
import { fireCallTrackingBeacon } from "@/components/CallButton";
import { siteConfig } from "@/lib/config/site";

export interface MobileStickyCallBarProps {
  serviceSlug?: string;
  areaSlug?: string;
  label?: string;
}

/**
 * Fixed bottom mobile-only call bar (md:hidden) with high-urgency #EA580C CTA
 * kept compact to stay well under the 15% mobile sticky height cap.
 */
export default function MobileStickyCallBar({
  serviceSlug,
  areaSlug,
  label = `Call ${siteConfig.phoneDisplay}`,
}: MobileStickyCallBarProps) {
  return (
    <div
      role="region"
      aria-label="24/7 Houston Emergency Plumbing Call Bar"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800 bg-slate-900/95 px-3 py-2 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-white">
            Emergency? Speak to a Plumber Now
          </p>
          <p className="truncate text-[11px] text-slate-300">
            24/7 Greater Houston Local Dispatch
          </p>
        </div>

        <a
          href={`tel:${siteConfig.phone}`}
          data-tracked-call="true"
          data-event="phone_click_mobile_sticky"
          data-placement="mobile_sticky_call_bar"
          aria-label={`Emergency? Speak to a Plumber Now — Call ${siteConfig.phoneDisplay}`}
          onClick={() =>
            fireCallTrackingBeacon({
              eventType: "sticky_bar_call",
              placement: "mobile_sticky_call_bar",
              serviceSlug,
              areaSlug,
            })
          }
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-orange-600/25 transition-colors hover:bg-orange-700 active:bg-orange-700"
        >
          <Phone className="h-3.5 w-3.5 shrink-0 fill-white" aria-hidden="true" />
          <span>{label}</span>
        </a>
      </div>
    </div>
  );
}
