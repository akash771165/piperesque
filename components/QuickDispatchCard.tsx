"use client";

import { useState } from "react";
import { CheckCircle2, Phone, ShieldCheck } from "lucide-react";
import { fireCallTrackingBeacon } from "@/components/CallButton";

const SERVICE_OPTIONS = [
  { slug: "burst-pipe-repair", label: "Emergency Burst Pipe Repair" },
  { slug: "water-heater-repair", label: "Water Heater Repair & Replacement" },
  { slug: "slab-leak-detection", label: "Slab Leak Detection & Repair" },
  { slug: "sewer-drain-cleaning", label: "Sewer Line Backup & Hydro Jetting" },
  { slug: "gas-line-repair", label: "Gas Line Leak Detection & Repair" },
  { slug: "tankless-water-heater", label: "Tankless Water Heater Installation" },
  { slug: "emergency-drain-cleaning", label: "Emergency Drain Clog Removal" },
  { slug: "24-7-emergency-plumber", label: "24/7 Emergency Plumber Dispatch" },
] as const;

export interface QuickDispatchCardProps {
  defaultServiceSlug?: string;
  defaultAreaSlug?: string;
  areaDisplayName?: string;
  heading?: string;
}

export default function QuickDispatchCard({
  defaultServiceSlug = "24-7-emergency-plumber",
  defaultAreaSlug,
  areaDisplayName = "Greater Houston",
  heading = "Request Paid Emergency Dispatch",
}: QuickDispatchCardProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [serviceSlug, setServiceSlug] = useState(defaultServiceSlug);
  const [urgency, setUrgency] = useState<"emergency" | "same_day" | "scheduled">(
    "emergency"
  );
  const [issueSummary, setIssueSummary] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [website, setWebsite] = useState(""); // Honeypot trap

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    leadId: string;
    qualified: boolean;
    message: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const selected =
        SERVICE_OPTIONS.find((item) => item.slug === serviceSlug) ??
        SERVICE_OPTIONS[SERVICE_OPTIONS.length - 1];

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          zipCode,
          serviceSlug: selected.slug,
          serviceLabel: selected.label,
          areaSlug: defaultAreaSlug ?? null,
          urgency,
          issueSummary,
          consentAccepted,
          sourcePage:
            typeof window !== "undefined" ? window.location.pathname : "/",
          website,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(
          json.error ||
            "Please check your name, 10-digit phone number, and 5-digit Houston ZIP code."
        );
        return;
      }

      setResult({
        leadId: String(json.leadId || "CONFIRMED"),
        qualified: Boolean(json.qualified ?? true),
        message:
          json.message ||
          "Dispatch request received. For immediate active flooding, call 877-587-3986 now.",
      });
    } catch {
      setError(
        "Unable to submit online right now. Please call 877-587-3986 directly for immediate dispatch."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      id="quick-dispatch"
      className="rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm"
    >
      <div className="border-b border-slate-100 pb-4">
        <p className="text-xs font-semibold text-blue-700">
          24/7 Paid Emergency Repair &amp; Installation Dispatch
        </p>
        <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-950">
          {heading}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Serving {areaDisplayName}. Fastest connection for active leaks is calling{" "}
          <a
            href="tel:+18775873986"
            data-tracked-call="true"
            onClick={() =>
              fireCallTrackingBeacon({
                eventType: "tel_click",
                placement: "quick_dispatch_inline_link",
                serviceSlug,
                areaSlug: defaultAreaSlug,
              })
            }
            className="font-mono font-semibold text-slate-950 underline decoration-amber-500 underline-offset-2"
          >
            877-587-3986
          </a>
          .
        </p>
      </div>

      {result ? (
        <div
          role="status"
          className="mt-5 space-y-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-emerald-950">
                Dispatch Request Logged ({result.leadId.slice(0, 8).toUpperCase()})
              </p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                {result.message}
              </p>
            </div>
          </div>

          <a
            href="tel:+18775873986"
            data-tracked-call="true"
            onClick={() =>
              fireCallTrackingBeacon({
                eventType: "tel_click",
                placement: "quick_dispatch_post_submit",
                serviceSlug,
                areaSlug: defaultAreaSlug,
              })
            }
            className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            Call 877-587-3986 for Immediate Dispatch
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          {/* Hidden spam honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="qd-website">Website</label>
            <input
              id="qd-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qd-name"
                className="block text-xs font-medium text-slate-700"
              >
                Your Name
              </label>
              <input
                id="qd-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Ramirez"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="qd-phone"
                className="block text-xs font-medium text-slate-700"
              >
                Callback Phone
              </label>
              <input
                id="qd-phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(713) 555-0194"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qd-zip"
                className="block text-xs font-medium text-slate-700"
              >
                Houston ZIP Code
              </label>
              <input
                id="qd-zip"
                type="text"
                inputMode="numeric"
                maxLength={5}
                required
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                placeholder="77008"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="qd-urgency"
                className="block text-xs font-medium text-slate-700"
              >
                Urgency Level
              </label>
              <select
                id="qd-urgency"
                value={urgency}
                onChange={(e) =>
                  setUrgency(e.target.value as "emergency" | "same_day" | "scheduled")
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="emergency">Active Emergency (Now)</option>
                <option value="same_day">Urgent Same-Day Repair</option>
                <option value="scheduled">Planned Replacement / Quote</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="qd-service"
              className="block text-xs font-medium text-slate-700"
            >
              Plumbing Issue
            </label>
            <select
              id="qd-service"
              value={serviceSlug}
              onChange={(e) => setServiceSlug(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {SERVICE_OPTIONS.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="qd-details"
              className="block text-xs font-medium text-slate-700"
            >
              Brief Problem Notes (Optional)
            </label>
            <textarea
              id="qd-details"
              rows={2}
              value={issueSummary}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder="e.g., Attic pipe leaking above garage, main valve turned off"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-slate-300 text-blue-700"
            />
            <span>
              I request paid plumbing service dispatch and consent to connection with
              independent local plumbing contractors through PipeResque / Plumbing Work
              Pros (Leads Smart Inc.).
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full whitespace-nowrap rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting ? "Routing Dispatch Request..." : "Request Emergency Callback"}
          </button>

          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>Upfront contractor pricing reviewed on site before paid work begins.</span>
          </p>
        </form>
      )}
    </div>
  );
}
