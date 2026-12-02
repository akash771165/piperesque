import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldAlert } from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CallButton from "@/components/CallButton";
import CiteDataSnippet from "@/components/CiteDataSnippet";
import { ENTERPRISE_SERVICES } from "@/data/services";
import { HOUSTON_AREAS } from "@/data/areas";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";

const GUIDE_TITLE = "2026 Houston Plumbing Repair Cost & Emergency Prevention Report";
const GUIDE_DESCRIPTION =
  "2026 Greater Houston plumbing cost benchmarks for burst pipes, Beaumont clay slab leaks, hydro-jetting, gas red-tag clearance & attic water heaters—with local freeze prevention data.";
const CANONICAL_URL = "https://www.piperesque.com/houston-plumbing-cost-guide";

export const metadata: Metadata = {
  title: { absolute: `${GUIDE_TITLE} | PipeResque` },
  description: GUIDE_DESCRIPTION,
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    title: `${GUIDE_TITLE} | PipeResque`,
    description: GUIDE_DESCRIPTION,
    url: CANONICAL_URL,
    siteName: "PipeResque",
    type: "article",
    images: [
      {
        url: "/images/emergency.webp",
        width: 1200,
        height: 630,
        alt: GUIDE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${GUIDE_TITLE} | PipeResque`,
    description: GUIDE_DESCRIPTION,
    images: ["/images/emergency.webp"],
  },
};

const COST_BENCHMARKS = [
  {
    category: "Emergency Burst Pipe Repair (Attic / Wall)",
    slug: "burst-pipe-repair",
    low: "$285",
    median: "$575",
    high: "$1,850",
    costDriver: "Pipe material (PEX vs. CPVC/Copper), attic crawl access, freeze surge",
  },
  {
    category: "Electronic Slab Leak Detection (Non-Invasive)",
    slug: "slab-leak-detection",
    low: "$375",
    median: "$495",
    high: "$650",
    costDriver: "Acoustic listening, thermal imaging, static line isolation",
  },
  {
    category: "Slab Leak Overhead Attic PEX Reroute",
    slug: "slab-leak-detection",
    low: "$1,450",
    median: "$2,150",
    high: "$2,950",
    costDriver: "Line length, manifold tie-in, insulation & drywall access",
  },
  {
    category: "Main Sewer Line Clearing & 4,000 PSI Hydro Jetting",
    slug: "sewer-drain-cleaning",
    low: "$245",
    median: "$625",
    high: "$975",
    costDriver: "Root density, cleanout availability, HD fiber-optic camera verification",
  },
  {
    category: "Garage 40–50 Gal Water Heater Swap (Gas/Electric)",
    slug: "water-heater-repair",
    low: "$1,450",
    median: "$1,950",
    high: "$2,650",
    costDriver: "Fuel type, code expansion tank, pan & municipal permit fees",
  },
  {
    category: "Attic 50 Gal Water Heater Swap (Two-Tech Lift)",
    slug: "water-heater-repair",
    low: "$1,850",
    median: "$2,550",
    high: "$3,350",
    costDriver: "Drain pan replacement, secondary soffit overflow, attic rigging",
  },
  {
    category: "Condensing Gas Tankless Water Heater Install",
    slug: "tankless-water-heater",
    low: "$2,600",
    median: "$3,950",
    high: "$5,800",
    costDriver: "Gas line BTU upsizing, PVC venting, scale filter & condensate drain",
  },
  {
    category: "CenterPoint Gas Red-Tag Repair & Permit Test",
    slug: "gas-line-repair",
    low: "$550",
    median: "$925",
    high: "$1,450",
    costDriver: "Static pressure testing, City of Houston permit inspection & repair",
  },
] as const;

const HOUSTON_RISK_MATRIX = [
  {
    hazard: "Expansive Beaumont Gumbo Clay",
    affectedZones: "Houston Metro, Sugar Land, Pearland, Clear Lake, Bellaire, Memorial",
    primaryFailure: "Under-slab copper pinhole leaks & offset 4-inch sewer lateral joints",
    preventionAction: "Maintain consistent foundation moisture watering in July–Sept droughts; install overhead PEX reroutes instead of breaking slab tile.",
  },
  {
    hazard: "Pre-1970 Galvanized & Cast-Iron Systems",
    affectedZones: "The Heights, Montrose, Pasadena, Baytown, Older Spring/Humble",
    primaryFailure: "Internal rust pressure collapse & bottom-channel cast-iron sewer rot",
    preventionAction: "Schedule an HD sewer camera scope before hydro-jetting; replace brittle galvanized supply lines with Type A PEX.",
  },
  {
    hazard: "Gulf Coast Hard Water (8–12 GPG) & Chloramines",
    affectedZones: "Katy, Cypress, Spring, League City, Houston Metro",
    primaryFailure: "Attic tank sediment rumbling (8–11 yr failure) & tankless scale lockouts",
    preventionAction: "Flush storage tanks and descale tankless heat exchangers every 12 months; test thermal expansion tanks annually.",
  },
  {
    hazard: "Sub-28°F Arctic Front Pipe Bursts",
    affectedZones: "Spring, Cypress, Katy, The Heights (pier-and-beam), Midtown rooftops",
    primaryFailure: "Split attic CPVC/copper lines, cracked brass PVB backflow bells & hose bibbs",
    preventionAction: "Upgrade seized gate shutoffs to quarter-turn ball valves, drain PVB backflow assemblies, and insulate attic trunks with closed-cell foam.",
  },
] as const;

const GUIDE_FAQS = [
  {
    question: "How much does an emergency plumber cost in Houston, TX in 2026?",
    answer:
      "Paid emergency plumbing dispatch and diagnostic isolation in Greater Houston typically runs $149–$275 after hours, with common burst pipe or main sewer clearing repairs totaling $285–$975 depending on access, parts, and severity.",
  },
  {
    question: "Why do Houston plumbing repairs often cost more in attics or under concrete slabs?",
    answer:
      "Attic water heaters require two-technician haul-outs and code-mandated drain pans to protect drywall ceilings, while concrete slab leaks require electronic acoustic locating and overhead PEX-A rerouting to avoid invasive concrete jackhammering.",
  },
  {
    question: "Can Houston realtors, HOAs, and local journalists cite the 2026 PipeResque Cost Guide?",
    answer:
      "Yes. Real estate agents, HOA newsletters, insurance educators, and local publications may freely reference these Greater Houston cost benchmarks and freeze/clay-soil prevention findings using the attribution snippet below.",
  },
];

export default function HoustonPlumbingCostGuidePage() {
  const graphSchema = buildPageGraphSchema({
    pageUrl: CANONICAL_URL,
    pageName: GUIDE_TITLE,
    description: GUIDE_DESCRIPTION,
    serviceName: "2026 Houston Plumbing Cost Benchmarks & Emergency Dispatch",
    serviceType: "Plumbing Cost Research & Emergency Dispatch",
    areaServedName: "Greater Houston",
    breadcrumbs: [
      { name: "Home", url: "https://www.piperesque.com/" },
      { name: "2026 Houston Plumbing Cost Guide", url: CANONICAL_URL },
    ],
    faqs: GUIDE_FAQS,
    isArticleReport: {
      headline: GUIDE_TITLE,
      datePublished: "2026-01-15",
      dateModified: "2026-12-01",
    },
  });

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLdSafe(graphSchema) }}
      />

      <Navbar />

      <main>
        {/* REPORT HEADER */}
        <section className="border-b border-slate-800 bg-slate-950 py-14 text-white md:py-20">
          <div className="container-custom max-w-5xl">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-slate-200">2026 Houston Plumbing Cost Guide</span>
            </nav>

            <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-amber-400">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Annual Local Infrastructure &amp; Pricing Benchmark · Updated December 2026</span>
            </p>

            <h1 className="mt-3 text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {GUIDE_TITLE}
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg">
              Transparent Greater Houston plumbing cost ranges, Beaumont gumbo clay slab-leak
              mechanics, Gulf Coast freeze vulnerability data, and homeowner shutoff checklists
              compiled across 16 Houston-area municipalities.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <CallButton
                label="Need Dispatch Now? Call 877-587-3986"
                placement="cost_guide_hero"
                eventType="hero_call_click"
              />
              <a
                href="#cite-this-data"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-200 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-amber-400"
              >
                Cite This Report
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* KEY 2026 HOUSTON BENCHMARK METRICS */}
        <section className="border-b border-slate-200 bg-slate-50">
          <div className="container-custom max-w-5xl grid grid-cols-2 divide-slate-200 py-7 md:grid-cols-4 md:divide-x">
            <div className="px-4 py-2 md:pl-0">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                8–12 GPG
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Avg. Greater Houston water hardness
              </p>
            </div>
            <div className="px-4 py-2">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                8–11 yrs
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Typical Houston attic tank lifespan
              </p>
            </div>
            <div className="px-4 py-2">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                $285–$975
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Core burst pipe &amp; sewer clearing band
              </p>
            </div>
            <div className="px-4 py-2 md:pr-0">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-950">
                16 Hubs
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Harris, Fort Bend, Brazoria &amp; Galveston
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 1: 2026 COST COMPARISON TABLE */}
        <article className="py-14 md:py-16">
          <div className="container-custom max-w-5xl space-y-14">
            <section>
              <p className="text-xs font-semibold text-blue-700">
                01. 2026 Greater Houston Repair &amp; Replacement Cost Table
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Line-by-Line Houston Plumbing Cost Benchmarks
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                The ranges below reflect typical paid contractor pricing across Houston Metro,
                Katy, Sugar Land, Cypress, Pearland, Spring, Pasadena, and Inner Loop
                neighborhoods. Actual on-site quotes vary by pipe accessibility, permit
                jurisdiction, after-hours urgency, and replacement equipment tier.
              </p>

              <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="px-4 py-3.5">Plumbing Service Scope</th>
                      <th className="px-4 py-3.5 text-right">Low</th>
                      <th className="px-4 py-3.5 text-right">Houston Median</th>
                      <th className="px-4 py-3.5 text-right">High</th>
                      <th className="px-4 py-3.5">Primary Local Cost Drivers</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {COST_BENCHMARKS.map((row) => (
                      <tr key={row.category} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          <Link
                            href={`/services/${row.slug}`}
                            className="hover:text-blue-700 hover:underline"
                          >
                            {row.category}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-600">
                          {row.low}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-slate-950">
                          {row.median}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-600">
                          {row.high}
                        </td>
                        <td className="px-4 py-3.5 text-xs leading-5 text-slate-600">
                          {row.costDriver}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* SECTION 2: BEAUMONT CLAY, FREEZE & HARD-WATER RISK MATRIX */}
            <section>
              <p className="text-xs font-semibold text-blue-700">
                02. Regional Failure Modes &amp; Prevention Matrix
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Houston Freeze, Gumbo Clay Slab-Leak &amp; Pipe-Age Risk Data
              </h2>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {HOUSTON_RISK_MATRIX.map((item) => (
                  <div
                    key={item.hazard}
                    className="rounded-xl border border-slate-200 bg-white p-6"
                  >
                    <h3 className="text-base font-bold text-slate-950">{item.hazard}</h3>
                    <p className="mt-1.5 text-xs font-medium text-blue-700">
                      Highest Exposure: {item.affectedZones}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-slate-700">
                      <strong className="font-semibold text-slate-900">Typical Failure:</strong>{" "}
                      {item.primaryFailure}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      <strong className="font-semibold text-slate-900">Prevention:</strong>{" "}
                      {item.preventionAction}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 3: COPYABLE CITE THIS DATA SNIPPET */}
            <section id="cite-this-data">
              <p className="text-xs font-semibold text-blue-700">
                03. Open Attribution for Bloggers, Realtors &amp; HOAs
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Embed or Reference This 2026 Houston Plumbing Report
              </h2>
              <div className="mt-5">
                <CiteDataSnippet />
              </div>
            </section>

            {/* SECTION 4: SERVICE & AREA CROSS-LINKS */}
            <section className="grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-2">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Deep-Dive Service Pricing &amp; Dispatch Pages
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {ENTERPRISE_SERVICES.map((service) => (
                    <li key={service.slug}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="text-blue-700 hover:underline"
                      >
                        {service.name} in Houston →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Local Houston &amp; Suburb Infrastructure Profiles
                </h3>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {HOUSTON_AREAS.map((area) => (
                    <Link
                      key={area.slug}
                      href={`/areas/${area.slug}`}
                      className="text-slate-700 hover:text-blue-700 hover:underline"
                    >
                      {area.name}
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 5: REPORT FAQS */}
            <section className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
                Frequently Asked Questions About Houston Plumbing Costs
              </h2>
              <div className="mt-6 space-y-3">
                {GUIDE_FAQS.map((faq) => (
                  <details
                    key={faq.question}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <summary className="cursor-pointer list-none text-sm font-bold text-slate-950 sm:text-base">
                      {faq.question}
                    </summary>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* BOTTOM DISPATCH CALLOUT */}
            <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-950 p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  24/7 Paid Emergency Repair &amp; Installation Dispatch
                </p>
                <p className="mt-1 text-lg font-bold">
                  Facing an Active Houston Plumbing Emergency?
                </p>
              </div>
              <CallButton
                label="Call 877-587-3986"
                placement="cost_guide_bottom"
              />
            </section>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
