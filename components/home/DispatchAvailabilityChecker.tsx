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
  | "pearland"
  | "spring"
  | "the-woodlands"
  | "baytown";

type IssueKey =
  | "water-heater"
  | "water-sewer"
  | "slab-leak"
  | "drain-jetting"
  | "general-gas";

const AREAS: {
  key: AreaKey;
  label: string;
  zips: string;
  plumbers: number;
  eta: string;
}[] = [
  { key: "houston", label: "Houston", zips: "77002–77098", plumbers: 5, eta: "30–45 mins" },
  { key: "katy", label: "Katy", zips: "77449, 77450, 77494", plumbers: 3, eta: "35–45 mins" },
  { key: "cypress", label: "Cypress", zips: "77410, 77429, 77433", plumbers: 3, eta: "35–50 mins" },
  { key: "sugar-land", label: "Sugar Land", zips: "77478, 77479, 77498", plumbers: 3, eta: "35–50 mins" },
  { key: "pearland", label: "Pearland", zips: "77581, 77584", plumbers: 3, eta: "35–50 mins" },
  { key: "spring", label: "Spring", zips: "77373, 77379, 77386", plumbers: 3, eta: "35–50 mins" },
  { key: "the-woodlands", label: "The Woodlands", zips: "77380–77389", plumbers: 2, eta: "40–55 mins" },
  { key: "baytown", label: "Baytown", zips: "77520–77523", plumbers: 2, eta: "40–55 mins" },
];

const ISSUES: {
  key: IssueKey;
  label: string;
  serviceSlug: string;
  truckNote: string;
  shutoffTip: string;
}[] = [
  {
    key: "water-heater",
    label: "Water Heater",
    serviceSlug: "gas-water-heater-repair",
    truckNote: "Standard tank & tankless repair, gas valves, and attic leak shutoffs",
    shutoffTip: "Close the cold inlet valve above the tank; evacuate first if smelling gas.",
  },
  {
    key: "water-sewer",
    label: "Water & Sewer Line",
    serviceSlug: "sewer-line-repair",
    truckNote: "Main line repair, sewer camera inspection & trenchless options",
    shutoffTip: "Stop showers, toilets, and washers immediately during a sewer backup.",
  },
  {
    key: "slab-leak",
    label: "Slab / Leak",
    serviceSlug: "slab-leak-repair",
    truckNote: "Acoustic slab leak detection, electronic locating & PEX repiping",
    shutoffTip: "Shut off your main water valve near the garage or street meter box.",
  },
  {
    key: "drain-jetting",
    label: "Drain / Hydro-Jet",
    serviceSlug: "drain-cleaning",
    truckNote: "Motorized drain augering, yard drains & high-pressure hydro-jetting",
    shutoffTip: "Skip chemical drain openers so the technician can clear the line safely.",
  },
  {
    key: "general-gas",
    label: "Burst Pipe / Gas",
    serviceSlug: "gas-line-repair",
    truckNote: "Burst pipes, disposals, fixtures, gas line repair & safety checks",
    shutoffTip: "For natural gas odor, evacuate & call CenterPoint Energy (713-659-2111) first.",
  },
];

export default function DispatchAvailabilityChecker() {
  const [selectedArea, setSelectedArea] = useState<AreaKey>("houston");
  const [selectedIssue, setSelectedIssue] = useState<IssueKey>("water-sewer");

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
    <div
      id="availability"
      className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-7"
    >
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold text-orange-600">
              Check Local Availability
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900">
              Estimated Response Near You
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
            24/7 CST
          </span>
        </div>

        {/* 8 Greater Houston Area Selector */}
        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>1. Select Your Area</span>
          </p>
          <div
            role="group"
            aria-label="Select Greater Houston Area"
            className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"
          >
            {AREAS.map((item) => {
              const active = item.key === selectedArea;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedArea(item.key)}
                  aria-pressed={active}
                  className={`min-h-[40px] cursor-pointer truncate rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-1 ${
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

        {/* 5 Core Issue Selector */}
        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Wrench className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>2. Select Issue Type</span>
          </p>
          <div
            role="group"
            aria-label="Select Plumbing Issue Type"
            className="mt-2 flex flex-wrap gap-1.5"
          >
            {ISSUES.map((item) => {
              const active = item.key === selectedIssue;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedIssue(item.key)}
                  aria-pressed={active}
                  className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-1 ${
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

        {/* Live Availability Result */}
        <div
          aria-live="polite"
          className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 tabular-nums">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                {area.plumbers} Local Pros Near {area.label}
              </span>
            </p>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-slate-700">
              <Clock className="h-3.5 w-3.5 text-orange-600" aria-hidden="true" />
              Est. {area.eta}
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-700">
            <strong className="font-semibold text-slate-900">
              {issue.label} ({area.zips}):
            </strong>{" "}
            {issue.truckNote}.
          </p>

          <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] leading-4 text-slate-600">
            <strong className="font-semibold text-slate-800">Before calling:</strong>{" "}
            {issue.shutoffTip}
          </p>
        </div>
      </div>

      {/* Direct Call CTA */}
      <div className="mt-5">
        <a
          href={`tel:${siteConfig.phone}`}
          onClick={handleCallClick}
          data-tracked-call="true"
          data-event="phone_click_availability_checker"
          aria-label={`Call ${siteConfig.phoneDisplay} for ${issue.label} service near ${area.label}`}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-orange-600/20 transition-all duration-150 hover:bg-orange-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2 sm:text-base"
        >
          <Phone className="h-4 w-4 shrink-0 fill-white" aria-hidden="true" />
          <span className="truncate">
            Tap to Call {siteConfig.phoneDisplay} · {area.label}
          </span>
        </a>

        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>24/7/365 local referral · Live arrival window confirmed on call</span>
        </p>
      </div>
    </div>
  );
}
