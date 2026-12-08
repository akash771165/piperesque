"use client";

import { useState } from "react";
import { CheckCircle2, Clock, MapPin, Phone, ShieldCheck, Wrench } from "lucide-react";
import { fireCallTrackingBeacon } from "@/components/CallButton";
import { siteConfig } from "@/lib/config/site";

type AreaKey =
  | "houston"
  | "katy"
  | "cypress"
  | "sugar-land"
  | "the-woodlands"
  | "spring";

type IssueKey = "sewer-line" | "leak" | "drain" | "water-heater";

const AREAS: { key: AreaKey; label: string; zips: string; plumbers: number; eta: string }[] = [
  { key: "houston", label: "Houston", zips: "77002–77098", plumbers: 5, eta: "30–45 mins" },
  { key: "katy", label: "Katy", zips: "77449, 77450, 77494", plumbers: 3, eta: "35–45 mins" },
  { key: "cypress", label: "Cypress", zips: "77410, 77429, 77433", plumbers: 3, eta: "35–50 mins" },
  { key: "sugar-land", label: "Sugar Land", zips: "77478, 77479, 77498", plumbers: 3, eta: "35–50 mins" },
  { key: "the-woodlands", label: "The Woodlands", zips: "77380–77389", plumbers: 2, eta: "40–55 mins" },
  { key: "spring", label: "Spring", zips: "77373, 77379, 77386", plumbers: 3, eta: "35–50 mins" },
];

const ISSUES: {
  key: IssueKey;
  label: string;
  serviceSlug: string;
  truckNote: string;
  shutoffTip: string;
}[] = [
  {
    key: "sewer-line",
    label: "Sewer Line",
    serviceSlug: "sewer-line-repair",
    truckNote: "Equipped for main cleanouts, HD camera scope & hydro-jetting",
    shutoffTip: "Pause showers, toilets, and washers until the main line clears.",
  },
  {
    key: "leak",
    label: "Leak / Burst Pipe",
    serviceSlug: "slab-leak-repair",
    truckNote: "Equipped for acoustic leak locating, copper & PEX-A repairs",
    shutoffTip: "Close your main water shutoff valve near the garage or curb box.",
  },
  {
    key: "drain",
    label: "Clogged Drain",
    serviceSlug: "drain-cleaning",
    truckNote: "Equipped with motorized augers & 4,000 PSI hydro-jetting",
    shutoffTip: "Avoid chemical drain cleaners—standing caustics slow safe repair.",
  },
  {
    key: "water-heater",
    label: "Water Heater",
    serviceSlug: "gas-water-heater-repair",
    truckNote: "Equipped for gas valves, thermocouples, T&P valves & tank swaps",
    shutoffTip: "Shut off cold inlet valve above the tank; evacuate first if smelling gas.",
  },
];

export default function DispatchAvailabilityChecker() {
  const [selectedArea, setSelectedArea] = useState<AreaKey>("katy");
  const [selectedIssue, setSelectedIssue] = useState<IssueKey>("sewer-line");

  const area = AREAS.find((a) => a.key === selectedArea) ?? AREAS[0];
  const issue = ISSUES.find((i) => i.key === selectedIssue) ?? ISSUES[0];

  const handleCallClick = () => {
    fireCallTrackingBeacon({
      eventType: "hero_call_click",
      placement: "home_availability_checker",
      serviceSlug: issue.serviceSlug,
      areaSlug: area.key,
    });
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-7">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold text-orange-600">
              Instant Dispatch Availability Checker
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900">
              Check Local Technicians Near You
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
            24/7 CST
          </span>
        </div>

        {/* Area Selector */}
        <div className="mt-5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>1. Select Your Greater Houston Area</span>
          </p>
          <div
            role="group"
            aria-label="Select Houston Service Area"
            className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {AREAS.map((item) => {
              const active = item.key === selectedArea;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedArea(item.key)}
                  aria-pressed={active}
                  className={`min-h-[42px] cursor-pointer truncate rounded-lg border px-3 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-1 ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Issue Selector */}
        <div className="mt-5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Wrench className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>2. Select Your Plumbing Emergency</span>
          </p>
          <div
            role="group"
            aria-label="Select Plumbing Emergency Type"
            className="mt-2.5 grid grid-cols-2 gap-2"
          >
            {ISSUES.map((item) => {
              const active = item.key === selectedIssue;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedIssue(item.key)}
                  aria-pressed={active}
                  className={`min-h-[42px] cursor-pointer truncate rounded-lg border px-3 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-1 ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Result Panel */}
        <div
          aria-live="polite"
          className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 tabular-nums">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                {area.plumbers} Plumbers Available Near {area.label}
              </span>
            </p>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-slate-700">
              <Clock className="h-3.5 w-3.5 text-orange-600" aria-hidden="true" />
              ETA: {area.eta}
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-700">
            <strong className="font-semibold text-slate-900">
              {issue.label} ({area.zips}):
            </strong>{" "}
            {issue.truckNote}.
          </p>

          <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] leading-4 text-slate-600">
            <strong className="font-semibold text-slate-800">Quick tip:</strong>{" "}
            {issue.shutoffTip}
          </p>
        </div>
      </div>

      {/* Instant Call CTA */}
      <div className="mt-5">
        <a
          href={`tel:${siteConfig.phone}`}
          onClick={handleCallClick}
          data-tracked-call="true"
          data-event="phone_click_availability_checker"
          aria-label={`Call ${siteConfig.phoneDisplay} for ${issue.label} dispatch near ${area.label}`}
          className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-xl bg-orange-600 px-6 py-3.5 text-base font-extrabold text-white shadow-md shadow-orange-600/20 transition-all duration-150 hover:bg-orange-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
        >
          <Phone className="h-5 w-5 shrink-0 fill-white" aria-hidden="true" />
          <span className="truncate">
            Call {siteConfig.phoneDisplay} · {area.label} Dispatch
          </span>
        </a>

        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>No forms · Direct local dispatch · Availability varies by ZIP</span>
        </p>
      </div>
    </div>
  );
}
