"use client";

import { Phone } from "lucide-react";

const DISPATCH_TEL = "tel:+18775873986";
const DISPATCH_DISPLAY = "877-587-3986";
const GA4_PROPERTY_ID = "545324869";

export interface CallButtonProps {
  label?: string;
  placement?: string;
  eventType?: "tel_click" | "hero_call_click" | "sticky_bar_call" | "pricing_table_call";
  serviceSlug?: string;
  areaSlug?: string;
  variant?: "primary" | "secondary" | "dark" | "compact";
  className?: string;
  fullWidth?: boolean;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function fireCallTrackingBeacon(params: {
  eventType: "tel_click" | "hero_call_click" | "sticky_bar_call" | "pricing_table_call";
  placement: string;
  serviceSlug?: string;
  areaSlug?: string;
}): void {
  try {
    const pagePath =
      typeof window !== "undefined" ? window.location.pathname : "/";
    const width = typeof window !== "undefined" ? window.innerWidth : 1024;
    const deviceType =
      width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";

    const payload = JSON.stringify({
      eventType: params.eventType,
      phoneNumber: "+18775873986",
      pagePath,
      placement: params.placement,
      serviceSlug: params.serviceSlug ?? null,
      areaSlug: params.areaSlug ?? null,
      ga4PropertyId: GA4_PROPERTY_ID,
      referrer: typeof document !== "undefined" ? document.referrer || null : null,
      deviceType,
    });

    // Non-blocking sendBeacon so native tel: dialer launches instantaneously
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/events", blob);
    } else if (typeof fetch === "function") {
      void fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }

    // Also push legacy closed-loop intent beacon for /growth compatibility
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const legacyBlob = new Blob(
        [
          JSON.stringify({
            type: "call",
            page: pagePath,
            event: params.eventType,
          }),
        ],
        { type: "application/json" }
      );
      navigator.sendBeacon("/api/track-intent", legacyBlob);
    }

    // GA4 (Property 545324869) non-blocking conversion event
    if (typeof window !== "undefined") {
      if (typeof window.gtag === "function") {
        window.gtag("event", "click_to_call", {
          event_category: "pay_per_call",
          event_label: params.placement,
          phone_number: "+18775873986",
          ga4_property_id: GA4_PROPERTY_ID,
          page_path: pagePath,
          service_slug: params.serviceSlug || "",
          area_slug: params.areaSlug || "",
          value: 1,
        });
      }
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: "click_to_call",
          ga4_property_id: GA4_PROPERTY_ID,
          placement: params.placement,
          page_path: pagePath,
          service_slug: params.serviceSlug || "",
          area_slug: params.areaSlug || "",
        });
      }
    }
  } catch {
    // Never interrupt native phone dialer launch
  }
}

export default function CallButton({
  label = `Call ${DISPATCH_DISPLAY}`,
  placement = "content_cta",
  eventType = "tel_click",
  serviceSlug,
  areaSlug,
  variant = "primary",
  className = "",
  fullWidth = false,
}: CallButtonProps) {
  const variantStyles: Record<NonNullable<CallButtonProps["variant"]>, string> = {
    primary:
      "bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold shadow-sm px-6 py-3.5 text-sm sm:text-base",
    secondary:
      "bg-blue-700 text-white hover:bg-blue-800 font-semibold px-6 py-3.5 text-sm sm:text-base",
    dark:
      "bg-slate-900 text-white hover:bg-slate-800 font-semibold px-6 py-3.5 text-sm sm:text-base",
    compact:
      "bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold px-4 py-2 text-xs sm:text-sm",
  };

  return (
    <a
      href={DISPATCH_TEL}
      data-tracked-call="true"
      data-placement={placement}
      aria-label={`${label} — 24/7 Houston Emergency Plumbing Dispatch`}
      onClick={() =>
        fireCallTrackingBeacon({
          eventType,
          placement,
          serviceSlug,
          areaSlug,
        })
      }
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg transition-colors duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 ${
        variantStyles[variant]
      } ${fullWidth ? "w-full" : ""} ${className}`}
    >
      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="tabular-nums">{label}</span>
    </a>
  );
}
