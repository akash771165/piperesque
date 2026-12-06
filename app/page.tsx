import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileBarChart2, MapPin, ShieldAlert } from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CallButton from "@/components/CallButton";
import QuickDispatchCard from "@/components/QuickDispatchCard";
import { ENTERPRISE_SERVICES } from "@/data/services";
import { HOUSTON_AREAS } from "@/data/areas";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";

const HOME_TITLE = "24/7 Emergency Plumber Houston | Fast Local Dispatch";
const HOME_DESCRIPTION =
  "Burst pipe, slab leak, sewer backup, or water heater leak in Houston? Call 877-587-3986 for 24/7 paid emergency dispatch across 16 Greater Houston areas.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: HOME_TITLE },
    description: HOME_DESCRIPTION,
    alternates: { canonical: "https://www.piperesque.com/" },
    openGraph: {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      url: "https://www.piperesque.com/",
      siteName: "PipeResque",
      type: "website",
      images: [
        {
          url: "/images/emergency.webp",
          width: 1200,
          height: 630,
          alt: "PipeResque 24/7 Houston Emergency Plumbing Dispatch",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      images: ["/images/emergency.webp"],
    },
  };
}

const HOME_PRICING_ROWS = [
  {
    service: "Emergency Burst Pipe & Active Shutoff Repair",
    slug: "burst-pipe-repair",
    severity: "Critical",
    range: "$285 – $850",
    window: "45–75 min",
  },
  {
    service: "Main Sewer Line Backup & 4,000 PSI Hydro Jetting",
    slug: "sewer-drain-cleaning",
    severity: "Critical",
    range: "$350 – $975",
    window: "45–75 min",
  },
  {
    service: "Acoustic Slab Leak Detection & Overhead PEX Reroute",
    slug: "slab-leak-repair",
    severity: "Urgent",
    range: "$375 – $2,950",
    window: "Same day",
  },
  {
    service: "Gas / Electric Water Heater Repair or Attic Swap",
    slug: "water-heater-repair",
    severity: "Urgent",
    range: "$245 – $3,350",
    window: "Same day",
  },
  {
    service: "Gas Line Leak Pressure Test & CenterPoint Red-Tag Fix",
    slug: "gas-line-repair",
    severity: "Critical",
    range: "$295 – $1,450",
    window: "Same day",
  },
  {
    service: "Condensing Gas Tankless Water Heater Installation",
    slug: "tankless-water-heater",
    severity: "Standard",
    range: "$2,600 – $5,800",
    window: "24–48 hrs",
  },
] as const;

const SAFETY_STEPS = [
  {
    step: "01. Shut off the main water valve immediately",
    detail:
      "Locate your quarter-turn ball valve on the exterior garage wall near a hose bibb—or shut the municipal curb valve inside the front meter box—to stop active flooding.",
  },
  {
    step: "02. Disconnect electricity or gas near active leaks",
    detail:
      "Flip breakers supplying wet ceilings or electric water heaters, and turn gas control dials to OFF if water pools around a tank burner.",
  },
  {
    step: "03. Halt all fixture draining during sewer backups",
    detail:
      "Stop washing machines, showers, and toilet flushing immediately when downstairs tubs gurgle; avoid pouring caustic chemical drain cleaners into standing sewage.",
  },
  {
    step: "04. Evacuate immediately for any natural gas odor",
    detail:
      "Leave the house without toggling switches, call CenterPoint Energy (713-659-2111 / 911) from outside, then call 877-587-3986 for licensed pressure-test repair.",
  },
] as const;

const HOME_FAQS = [
  {
    question: "How does PipeResque emergency plumbing dispatch work in Houston?",
    answer:
      "Calling 877-587-3986 connects Greater Houston homeowners directly with independent licensed local plumbing contractors through Plumbing Work Pros (Leads Smart Inc.) for paid 24/7 emergency repairs and installations.",
  },
  {
    question: "Why are slab leaks and sewer backups so common across Houston and suburbs?",
    answer:
      "Harris, Fort Bend, Brazoria, and Galveston Counties sit on expansive Beaumont gumbo clay that swells during heavy rainstorms and contracts during dry summers. This soil movement cracks under-slab copper pipes and separates buried sewer joints.",
  },
  {
    question: "Are the ballpark Houston repair prices shown online final quotes?",
    answer:
      "No. The published ballpark ranges reflect typical Greater Houston market pricing to help homeowners qualify urgency and scope before calling. Your dispatched licensed plumber provides an exact written quote on site before starting paid work.",
  },
  {
    question: "Who offers emergency pipe repair for a burst pipe in the Houston area?",
    answer:
      "PipeResque connects Greater Houston homeowners 24/7 with independent licensed local plumbers equipped for emergency burst pipe shutoffs, copper and PEX line repairs, and slab leak reroutes across Harris, Fort Bend, and Montgomery Counties. Call 877-587-3986 for live dispatch.",
  },
  {
    question: "Which Greater Houston neighborhoods and suburbs are covered 24/7?",
    answer:
      "Dispatch spans 16 Greater Houston hubs including Houston Metro, Katy, Sugar Land, Cypress, Pearland, Spring, Pasadena, The Heights, Montrose, Memorial, Midtown, Bellaire, Clear Lake, Humble, Baytown, and League City.",
  },
];

const PRIORITY_EMERGENCY_HUBS = [
  {
    title: "24-Hour Emergency Plumber Houston",
    href: "/services/emergency-plumbing",
    badge: "24/7 Burst Pipe & Flood Dispatch",
    summary:
      "Immediate valve shutoff triage and 24/7 independent local plumber routing for burst pipes, active leaks, and urgent Houston emergencies.",
  },
  {
    title: "Cypress, TX Emergency Plumber & Sewer Stoppages",
    href: "/service-areas/cypress",
    badge: "ZIP 77410, 77429, 77433",
    summary:
      "Dedicated Cypress hub for Bridgeland, Fairfield, Towne Lake, and Coles Crossing sewer stoppages, water line leaks, and clay-soil repairs.",
  },
  {
    title: "Houston Sewer Line Repair & Emergency Repipe",
    href: "/services/sewer-line-repair",
    badge: "Camera Scope · Hydro-Jet · CIPP",
    summary:
      "Compare HD sewer camera inspections, hydro-jetting, trenchless CIPP relining, and full sewer repiping for Beaumont clay soil lines.",
  },
  {
    title: "Houston Slab Leak Repair & Acoustic Detection",
    href: "/services/slab-leak-repair",
    badge: "Non-Invasive · PEX Reroute",
    summary:
      "5-minute street meter check, electronic acoustic pinpointing, overhead attic PEX rerouting, and exterior under-slab tunneling options.",
  },
  {
    title: "Spring, TX Drain Pipe Repair & Drain Cleaning",
    href: "/location/spring/drain-cleaning",
    badge: "ZIP 77373–77389",
    summary:
      "Clogged tub, slow kitchen drain, pine-root intrusion, and cast-iron or PVC drain pipe repair across Old Town Spring, Klein, and Imperial Oaks.",
  },
  {
    title: "Houston Gas, Electric & Tankless Water Heaters",
    href: "/services/water-heater-repair",
    badge: "Attic Code & Same-Day Help",
    summary:
      "Leaking attic drain pans, pilot light failures, thermal expansion tanks, and code-compliant gas or tankless water heater repairs.",
  },
] as const;

const CANONICAL_SERVICE_HREF_MAP: Record<string, string> = {
  "24-7-emergency-plumber": "/services/emergency-plumbing",
  "slab-leak-detection": "/services/slab-leak-repair",
};

const ONLY_IN_AREAS_SLUGS = new Set([
  "houston-metro",
  "montrose",
  "memorial",
  "midtown",
  "clear-lake",
  "league-city",
]);

function getCanonicalAreaHref(areaSlug: string): string {
  if (areaSlug === "spring") return "/location/spring/drain-cleaning";
  if (ONLY_IN_AREAS_SLUGS.has(areaSlug)) return `/areas/${areaSlug}`;
  return `/service-areas/${areaSlug}`;
}

export default function HomePage() {
  const graphSchema = buildPageGraphSchema({
    pageUrl: "https://www.piperesque.com/",
    pageName: HOME_TITLE,
    description: HOME_DESCRIPTION,
    serviceName: "24/7 Emergency Plumbing Dispatch in Greater Houston",
    serviceType: "Emergency Plumbing Repair & Installation",
    areaServedName: "Greater Houston",
    breadcrumbs: [{ name: "Home", url: "https://www.piperesque.com/" }],
    faqs: HOME_FAQS,
  });

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLdSafe(graphSchema) }}
      />

      <Navbar />

      <main>
        {/* HERO — 2-Column Stretched Split */}
        <section className="border-b border-slate-800 bg-slate-950 text-white">
          <div className="container-custom py-12 md:py-16 lg:py-20">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-amber-400">
                    Houston CST Live Dispatch · 24/7 Paid Emergency Repair &amp; Installation
                  </p>

                  <h1 className="mt-4 max-w-2xl text-balance text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                    Emergency Plumber Dispatch Across Greater Houston, TX
                  </h1>

                  <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                    Active burst pipe, concrete slab leak, main sewer backup, gas red tag, or
                    leaking attic water heater? Call our direct Houston dispatch line to
                    connect immediately with independent licensed local plumbers.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <CallButton
                      label="Call 877-587-3986 Now"
                      placement="home_hero_primary"
                      eventType="hero_call_click"
                      variant="primary"
                    />
                    <Link
                      href="/houston-plumbing-cost-guide"
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-200 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-white hover:decoration-amber-400"
                    >
                      View 2026 Houston Cost Guide
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-800 pt-5 text-xs leading-relaxed text-slate-400">
                  <strong className="font-semibold text-slate-200">
                    Pre-Call Qualification Notice:
                  </strong>{" "}
                  24/7 Paid Emergency Repair &amp; Installation Dispatch via Plumbing Work Pros
                  (Leads Smart Inc.). Upfront on-site contractor pricing is reviewed with you
                  before paid repair work starts.
                </div>
              </div>

              <div className="lg:col-span-5">
                <QuickDispatchCard
                  defaultServiceSlug="emergency-plumbing"
                  areaDisplayName="16 Greater Houston Areas"
                  heading="Fast Dispatch Callback Request"
                />
              </div>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH 4-COLUMN PROOF STRIP */}
        <section className="border-b border-slate-200 bg-slate-50">
          <div className="container-custom grid grid-cols-2 divide-slate-200 py-6 md:grid-cols-4 md:divide-x">
            <div className="px-4 py-2 md:pl-0">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                45–75 min
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Typical emergency arrival window
              </p>
            </div>
            <div className="px-4 py-2">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                16 Areas
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Houston Metro, Katy, Sugar Land &amp; more
              </p>
            </div>
            <div className="px-4 py-2">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                24/7 CST
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Nights, weekends &amp; freeze events
              </p>
            </div>
            <div className="px-4 py-2 md:pr-0">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                877-587-3986
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Direct licensed contractor routing
              </p>
            </div>
          </div>
        </section>

        {/* HOUSTON & SUBURB EMERGENCY PLUMBING HUBS (CRAWLABLE PRIORITY AUTHORITY DISTRIBUTION) */}
        <section className="border-b border-slate-200 bg-white py-14 md:py-16">
          <div className="container-custom">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  Direct Priority Dispatch Hubs
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  Houston &amp; Suburb Emergency Plumbing Hubs
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Jump directly to our canonical Greater Houston, Cypress, and Spring repair hubs for immediate shutoff steps, diagnostics, and 24/7 local referral dispatch.
                </p>
              </div>
              <a
                href="tel:+18775873986"
                data-event="phone_click_home_hubs"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-400"
              >
                Call (877) 587-3986
              </a>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PRIORITY_EMERGENCY_HUBS.map((hub) => (
                <Link
                  key={hub.href}
                  href={hub.href}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition-colors hover:border-blue-400 hover:bg-white"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                      {hub.badge}
                    </p>
                    <h3 className="mt-2 text-base font-bold text-slate-950 group-hover:text-blue-700">
                      {hub.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {hub.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700">
                    Open Priority Hub
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 8 HIGH-TICKET SERVICES */}
        <section className="py-16 md:py-20">
          <div className="container-custom">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-blue-700">
                  Core Emergency &amp; High-Ticket Services
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  Houston Plumbing Problems Dispatched 24/7
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                All Plumbing Services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ENTERPRISE_SERVICES.map((service, idx) => {
                const serviceHref =
                  CANONICAL_SERVICE_HREF_MAP[service.slug] ?? `/services/${service.slug}`;
                return (
                  <article
                    key={service.slug}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300"
                  >
                    <div>
                      <p className="font-mono text-xs tabular-nums text-slate-400">
                        0{idx + 1} · {service.category}
                      </p>
                      <h3 className="mt-2.5 text-lg font-bold tracking-tight text-slate-950">
                        <Link
                          href={serviceHref}
                          className="hover:text-blue-700"
                        >
                          {service.name}
                        </Link>
                      </h3>
                      <p className="mt-2.5 text-sm leading-6 text-slate-600">
                        {service.heroSubheadline}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {service.pricingTable[0]?.houstonBallpark}
                      </span>
                      <Link
                        href={serviceHref}
                        className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900"
                      >
                        Details
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* TRANSPARENT HOUSTON BALLPARK PRICING & SEVERITY TABLE */}
        <section className="border-y border-slate-200 bg-slate-50 py-16 md:py-20">
          <div className="container-custom">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-blue-700">
                  2026 Transparent Market Reference
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  Houston Plumbing Ballpark Pricing &amp; Urgency Matrix
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                  Review realistic Greater Houston repair ranges before calling so you know
                  what to expect from your independent licensed plumber.
                </p>
              </div>
              <CallButton
                label="Call 877-587-3986"
                placement="home_pricing_table"
                eventType="pricing_table_call"
                variant="dark"
              />
            </div>

            <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-5 py-3.5">Plumbing Emergency / Project</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5 text-right">Houston Ballpark Range</th>
                    <th className="px-5 py-3.5 text-right">Typical Dispatch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {HOME_PRICING_ROWS.map((row) => (
                    <tr key={row.slug} className="hover:bg-slate-50/80">
                      <td className="px-5 py-4 font-medium text-slate-900">
                        <Link
                          href={`/services/${row.slug}`}
                          className="hover:text-blue-700 hover:underline"
                        >
                          {row.service}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold">
                        <span
                          className={
                            row.severity === "Critical"
                              ? "text-red-700"
                              : row.severity === "Urgent"
                                ? "text-amber-700"
                                : "text-slate-600"
                          }
                        >
                          {row.severity}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-semibold tabular-nums text-slate-950">
                        {row.range}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-xs tabular-nums text-slate-600">
                        {row.window}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Need deeper cost tables covering attic water heaters, Beaumont clay slab leaks,
              and freeze prevention? Read the{" "}
              <Link
                href="/houston-plumbing-cost-guide"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                2026 Houston Plumbing Repair Cost &amp; Emergency Prevention Report
              </Link>
              .
            </p>
          </div>
        </section>

        {/* WHAT TO DO BEFORE THE PLUMBER ARRIVES */}
        <section className="py-16 md:py-20">
          <div className="container-custom">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-red-700">
                  Emergency Safety Protocol
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  What To Do Before The Plumber Arrives
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  Taking the right shutoff steps in the first three minutes often saves
                  thousands of dollars in Houston drywall, hardwood, and concrete slab damage
                  while your dispatched technician is en route.
                </p>
                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs leading-6 text-slate-600">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <ShieldAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    Paid Emergency Dispatch Reminder
                  </div>
                  <p className="mt-1.5">
                    877-587-3986 is a 24/7 paid emergency plumbing repair and installation
                    dispatch hotline. Tell the dispatcher whether your main shutoff is closed
                    and provide your 5-digit Houston ZIP code.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {SAFETY_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <h3 className="text-sm font-bold text-slate-950">{item.step}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 16 GREATER HOUSTON SERVICE AREAS HUB */}
        <section className="border-y border-slate-200 bg-slate-950 py-16 text-white md:py-20">
          <div className="container-custom">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-amber-400">
                  Hyper-Local Houston &amp; Suburb Coverage
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  16 Greater Houston Areas Served 24/7
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-300">
                  Every area guide includes exact ZIP codes, Beaumont clay soil risk profiles,
                  housing pipe-era warnings, and local ballpark pricing.
                </p>
              </div>
              <Link
                href="/areas"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-amber-400 hover:text-amber-300"
              >
                Explore All 16 Areas
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-3.5 sm:grid-cols-2 md:grid-cols-4">
              {HOUSTON_AREAS.map((area) => (
                <Link
                  key={area.slug}
                  href={getCanonicalAreaHref(area.slug)}
                  className="group rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition-colors hover:border-amber-400/60 hover:bg-slate-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white group-hover:text-amber-300">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      {area.name}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-300"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 font-mono text-[11px] tabular-nums text-slate-400">
                    ZIPs: {area.zipCodes.slice(0, 4).join(", ")}
                    {area.zipCodes.length > 4 ? " +" : ""}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* LINKABLE ASSET RESEARCH REPORT CALLOUT */}
        <section className="py-16">
          <div className="container-custom">
            <div className="flex flex-col justify-between gap-6 rounded-xl border border-slate-200 bg-slate-50 p-7 md:flex-row md:items-center md:p-9">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
                  <span>2026 Research &amp; Local Citation Resource</span>
                </div>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                  2026 Houston Plumbing Repair Cost &amp; Emergency Prevention Report
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Full line-by-line cost benchmarks for burst pipes, slab leaks, hydro-jetting,
                  gas red-tag clearance, and Houston freeze vulnerability data—built for
                  homeowners, local realtors, HOAs, and journalists.
                </p>
              </div>
              <Link
                href="/houston-plumbing-cost-guide"
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Read the 2026 Report
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="border-t border-slate-200 bg-slate-50 py-16 md:py-20">
          <div className="container-custom max-w-3xl">
            <p className="text-xs font-semibold text-blue-700">Common Questions</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Houston Emergency Plumbing Dispatch FAQs
            </h2>

            <div className="mt-8 space-y-3">
              {HOME_FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-xl border border-slate-200 bg-white p-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-950 sm:text-base">
                    <span>{faq.question}</span>
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:text-blue-700"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}