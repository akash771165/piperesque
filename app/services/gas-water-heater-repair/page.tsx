import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CTA from "@/components/sections/cta";
import FAQSection, { type FAQItem } from "@/components/sections/faq-section";
import EmergencyTriageBox from "@/components/seo/EmergencyTriageBox";
import GasSafetyAlert from "@/components/seo/GasSafetyAlert";
import PlumbingJsonLd from "@/components/seo/PlumbingJsonLd";
import LeadSmartEmbedSection from "@/components/contact/leadsmart-embed-section";
import { getPageSeoOverride } from "@/lib/growth/closed-loop-store";
import { mergeCompliantFaqs } from "@/lib/seo/gsc-faqs";

const PAGE_PATH = "/services/gas-water-heater-repair";
const PAGE_URL = `https://www.piperesque.com${PAGE_PATH}`;

const DEFAULT_TITLE = "Gas Water Heater Repair Houston TX | 24/7 Local Plumbers";
const DEFAULT_DESCRIPTION =
  "No hot water or pilot light out in Houston? Call (877) 587-3986 for 24/7 referral to licensed local gas water heater plumbers for safe same-day repairs.";

export async function generateMetadata(): Promise<Metadata> {
  const override = getPageSeoOverride(PAGE_PATH);
  const title = override?.title || DEFAULT_TITLE;
  const description = override?.description || DEFAULT_DESCRIPTION;

  return {
    title,
    description,
    keywords: [
      "gas hot water heater repair",
      "gas water heater repair houston tx",
      "gas hot water repairs",
      "gas water heater service",
      "gas water heater repair services",
      "water heater repair houston tx",
      "water heater pilot light repair houston",
      "gas water heater thermocouple replacement houston",
    ],
    openGraph: {
      title: `${title} | PipeResque`,
      description,
      url: PAGE_URL,
      siteName: "PipeResque",
      type: "website",
      locale: "en_US",
      images: [
        {
          url: "/images/services/water-heater-repair.webp",
          width: 1200,
          height: 630,
          alt: "24/7 Gas Water Heater Repair in Houston, TX",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PipeResque`,
      description,
      images: ["/images/services/water-heater-repair.webp"],
    },
    alternates: {
      canonical: PAGE_URL,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

const GAS_WATER_HEATER_FAQS: FAQItem[] = [
  {
    question: "Why does my gas water heater pilot light keep going out?",
    answer:
      "A pilot flame that lights while holding the knob down and extinguishes as soon as you release it usually points to a worn or carbon-fouled thermocouple, a failing thermopile, a clogged pilot orifice, a tripped thermal cutoff switch, or a faulty gas control valve. Call (877) 587-3986 to connect with an independent licensed Houston plumber for safe millivolt testing and gas-tight repair.",
  },
  {
    question:
      "What should I do if I smell natural gas near my water heater in Houston?",
    answer:
      "Do not attempt to relight the pilot, flip electrical switches, or inspect the gas line yourself. Evacuate everyone from the property immediately, move to a safe outdoor distance, and call CenterPoint Energy or 911 first. Once your gas utility clears or isolates the line, call (877) 587-3986 to reach an independent licensed local plumber for pressure testing and repair.",
  },
  {
    question:
      "Is it safe to relight a gas water heater after a Houston storm or power outage?",
    answer:
      "Standing-pilot gas tanks generally keep operating during brief power outages, while power-vent and tankless gas units require electricity for blowers and electronic ignition. Never relight any gas water heater that was exposed to floodwater or attic roof leaks, or if you smell gas—have an independent licensed technician inspect the burner chamber and gas control valve first.",
  },
  {
    question:
      "How long does a licensed plumber take to diagnose or replace a gas control valve?",
    answer:
      "Independent Houston plumbers typically perform incoming gas pressure and millivolt diagnostics during the initial service visit. Many thermocouple, igniter, or standard gas control valve repairs can be completed during the same visit when matching parts are on the truck, though exact scheduling and part availability depend on the independent provider and water heater model.",
  },
  {
    question:
      "What Houston attic code rules apply to gas water heater drain pans and flues?",
    answer:
      "Houston residential plumbing installations in attics and above finished living spaces require a properly sized drain pan piped to an approved exterior termination, a temperature and pressure (T&P) relief discharge line, adequate combustion air, proper B-vent flue clearances, and a thermal expansion tank on closed-loop systems. Confirm local permit and code requirements directly with the servicing licensed contractor.",
  },
  {
    question: "Does PipeResque perform gas water heater repairs directly?",
    answer:
      "No. PipeResque is a transparent 24/7 local referral service that connects Houston, Cypress, Katy, Spring, and Sugar Land homeowners with independent local plumbing professionals. All arrival windows, diagnostic fees, repair quotes, licensing, permits, and warranties are provided directly by the independent contractor.",
  },
];

const COMMON_FAILURES = [
  {
    title: "Thermocouple & Thermopile Failures",
    symptom: "Pilot lights while holding the knob, then goes out immediately.",
    detail:
      "This safety sensor generates millivolts from pilot heat to hold the gas valve open. Soot buildup, misalignment, or heat fatigue causes premature shutdowns.",
  },
  {
    title: "Gas Control Valve & Thermostat Faults",
    symptom: "Lukewarm water, overheating, error blink codes, or valve won't stay open.",
    detail:
      "When millivolt output checks out but the internal gas solenoid fails to latch or regulate burner temperature, an independent licensed plumber replaces and leak-tests the gas control assembly.",
  },
  {
    title: "Burner Assembly, Igniter & Pilot Orifice",
    symptom: "Weak yellow flame, delayed ignition pops, or soot around the burner door.",
    detail:
      "Dust, attic lint, and rust scale restrict airflow and pilot ports, creating incomplete combustion. Technicians clean sealed burner chambers and verify a crisp blue flame.",
  },
  {
    title: "Flue Venting, T&P Relief Valve & Attic Drain Pans",
    symptom: "Dripping discharge pipe, scorching smell, or water pooling in the attic pan.",
    detail:
      "Houston hard water and closed-loop pressure spikes stress T&P relief valves, expansion tanks, and flue draft hoods—issues that require prompt safety evaluation before ceiling damage occurs.",
  },
];

const REPAIR_VS_REPLACE_ROWS = [
  {
    factor: "Unit Age",
    repair: "Under 7–8 years old with a dry, intact steel tank",
    replace: "8–12+ years old (especially installed in a Houston attic)",
  },
  {
    factor: "Leak Location",
    repair: "Dripping T&P valve, drain valve, or top water supply flex line",
    replace: "Water seeping from the bottom tank seam or internal flue rust",
  },
  {
    factor: "Water Quality & Noise",
    repair: "Isolated pilot/thermocouple issue with clear hot water",
    replace: "Persistent rusty hot water or heavy rumbling from sediment scale",
  },
  {
    factor: "Safety & Venting",
    repair: "Serviceable gas valve, sensor, or minor draft hood realignment",
    replace: "Flood-damaged burner chamber or cracked combustion chamber",
  },
];

const SERVICE_AREAS_COVERED = [
  "Houston",
  "Cypress",
  "Katy",
  "Spring",
  "Sugar Land",
  "Pearland",
  "Memorial City",
  "Bellaire",
];

export default function GasWaterHeaterRepairPage() {
  const resolvedFaqs = mergeCompliantFaqs(GAS_WATER_HEATER_FAQS, PAGE_PATH);

  return (
    <main className="overflow-x-hidden bg-white text-slate-900">
      <PlumbingJsonLd
        pageUrl={PAGE_URL}
        serviceName="24/7 Gas Water Heater Repair Referral in Houston, TX"
        serviceType="Gas Water Heater Repair"
        description={DEFAULT_DESCRIPTION}
        areaServed={SERVICE_AREAS_COVERED}
        breadcrumbs={[
          { name: "Home", url: "https://www.piperesque.com" },
          { name: "Services", url: "https://www.piperesque.com/services" },
          {
            name: "Water Heater Repair",
            url: "https://www.piperesque.com/services/water-heater-repair",
          },
          { name: "Gas Water Heater Repair", url: PAGE_URL },
        ]}
        faqs={resolvedFaqs}
      />

      <Navbar />

      {/* Above-the-Fold Hero */}
      <section className="relative overflow-hidden bg-slate-950 py-20 text-white md:py-28">
        <Image
          src="/images/services/water-heater-repair.webp"
          alt="Gas water heater repair and diagnostics in Houston, Texas"
          fill
          priority
          quality={80}
          sizes="100vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-blue-950/90 to-slate-950/85" />

        <div className="container-custom relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-blue-200/90 sm:text-sm"
          >
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/services" className="hover:text-white hover:underline">
              Services
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/services/water-heater-repair"
              className="hover:text-white hover:underline"
            >
              Water Heater Repair
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">Gas Water Heater Repair</span>
          </nav>

          <div className="max-w-4xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 sm:text-sm">
              <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>24/7 Local Houston Gas Water Heater Referral</span>
            </p>

            <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
              24/7 Gas Water Heater Repair in Houston, TX
            </h1>

            <p className="mt-5 max-w-3xl text-lg leading-8 text-blue-100 sm:text-xl">
              Waking up to cold showers, a pilot light that refuses to stay lit,
              a blinking gas control valve, or water pooling in your attic drain
              pan? Follow the safety steps below first, then call{" "}
              <a
                href="tel:+18775873986"
                data-event="phone_click_hero_inline"
                className="font-bold text-amber-300 underline decoration-amber-400/60 underline-offset-4 hover:text-amber-200"
              >
                (877) 587-3986
              </a>{" "}
              to connect directly with an independent licensed local Houston
              plumber serving Greater Houston, Cypress, Katy, Spring, and Sugar
              Land.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <a
                href="tel:+18775873986"
                data-event="phone_click_gas_wh_hero"
                aria-label="Call (877) 587-3986 for 24/7 Houston gas water heater repair referral"
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-amber-500 px-8 py-4 text-base font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.98]"
              >
                <Phone className="h-5 w-5 shrink-0 fill-slate-950" aria-hidden="true" />
                <span>Call (877) 587-3986 Now</span>
              </a>

              <Link
                href="#request-referral"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-white/35 bg-white/10 px-7 py-4 text-base font-bold text-white transition hover:bg-white hover:text-slate-950"
              >
                Request Local Callback
              </Link>
            </div>

            <div className="max-w-3xl">
              <EmergencyTriageBox
                areaLabel="Houston Gas Water Heater Safety"
                stepOneTitle="Step 1: Check for Gas Odor or Active Tank Leaks"
                stepOneDetail="Smell rotten-egg natural gas? Leave the building immediately without flipping switches and call CenterPoint Energy or 911 first. No gas smell but water is leaking? Turn the cold-water inlet valve off and set the gas control dial to OFF."
                stepTwoDetail="Once the area is safe, call (877) 587-3986 anytime to connect with an independent local Houston plumber for thermocouple, gas control valve, burner, or leaking tank service."
                ctaLabel="Tap to Call (877) 587-3986"
                phoneEvent="phone_click_gas_wh_triage"
              />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <Clock className="mb-1.5 h-5 w-5 text-amber-400" aria-hidden="true" />
                <p className="text-sm font-bold text-white">24/7 Direct Call Line</p>
                <p className="mt-1 text-xs text-blue-200/90">
                  Availability &amp; arrival windows set by independent local pros.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <Users className="mb-1.5 h-5 w-5 text-amber-400" aria-hidden="true" />
                <p className="text-sm font-bold text-white">Independent Local Plumbers</p>
                <p className="mt-1 text-xs text-blue-200/90">
                  Serving Houston, Cypress, Katy, Spring, Sugar Land &amp; Pearland.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <Wrench className="mb-1.5 h-5 w-5 text-amber-400" aria-hidden="true" />
                <p className="text-sm font-bold text-white">Tank &amp; Gas Tankless</p>
                <p className="mt-1 text-xs text-blue-200/90">
                  Standing-pilot, electronic ignition, and attic installations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          <GasSafetyAlert areaLabel="Houston & Surrounding Areas" className="mb-12" />
        </div>

        <div className="container-custom grid gap-12 lg:grid-cols-3 lg:gap-14">
          {/* Primary Editorial & Diagnostic Column */}
          <div className="space-y-16 lg:col-span-2">
            {/* H2 #1: Emergency Safety Check */}
            <div className="border-b border-slate-200 pb-14">
              <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Emergency Safety Check: Pilot Out vs. Active Gas Odor
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
                Gas water heaters combine pressurized water lines, natural gas or
                propane fuel, and high-temperature exhaust venting. Before
                troubleshooting a cold shower, separate a routine ignition
                shutdown from a fuel or carbon monoxide hazard.
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl border-2 border-red-200 bg-red-50/70 p-6">
                  <div className="flex items-center gap-2 text-red-800">
                    <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <h3 className="text-lg font-extrabold">
                      Active Gas Odor or Hissing
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm leading-6 text-slate-800">
                    <li className="flex gap-2">
                      <span className="font-bold text-red-600">•</span>
                      <span>
                        Evacuate everyone immediately—do not touch light
                        switches, appliances, or the water heater dial.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-red-600">•</span>
                      <span>
                        Call CenterPoint Energy or 911 from outside at a safe
                        distance.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-red-600">•</span>
                      <span>
                        Once the utility isolates or red-tags the line, call{" "}
                        <strong>(877) 587-3986</strong> to reach an independent
                        licensed Houston plumber for pressure testing and gas
                        repair.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-center gap-2 text-blue-900">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                    <h3 className="text-lg font-extrabold">
                      Pilot Out or Tank Leaking (No Gas Odor)
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm leading-6 text-slate-700">
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-700">•</span>
                      <span>
                        If water is pooling in the attic or garage drain pan,
                        close the cold-water shutoff valve above the tank.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-700">•</span>
                      <span>
                        Turn the gas control knob to <strong>OFF</strong> (or
                        Pilot if instructed) and avoid forcing stuck valves.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-700">•</span>
                      <span>
                        Note any blinking LED status code on the gas valve, then
                        call <strong>(877) 587-3986</strong> to connect with a
                        local technician.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* H2 #2: Common Gas Water Heater Failures */}
            <div className="border-b border-slate-200 pb-14">
              <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Common Gas Water Heater Failures We Dispatch For
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
                Independent Houston plumbers inspect the entire gas train,
                combustion chamber, and venting path rather than guessing at
                parts. Most no-hot-water calls stem from four core systems:
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {COMMON_FAILURES.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <h3 className="text-lg font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
                      Typical Sign: {item.symptom}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-xl border border-blue-200 bg-blue-50/70 p-5">
                <p className="text-sm leading-6 text-slate-800">
                  <strong className="text-slate-950">
                    Houston Attic &amp; Hard-Water Factor:
                  </strong>{" "}
                  Many Greater Houston and Cypress homes locate gas water heaters
                  in hot attics where mineralized Gulf Coast water accelerates
                  tank sediment and stresses T&amp;P relief valves. Addressing a
                  slow drip or repeated pilot trip early helps prevent ceiling
                  water damage.
                </p>
              </div>
            </div>

            {/* H2 #3: Repair vs Replace */}
            <div className="border-b border-slate-200 pb-14">
              <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Repair vs. Replace: When a Leaking Houston Gas Tank Needs Swap-Out
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
                A failed thermocouple, piezo igniter, or gas control valve on a
                dry, younger tank is often a straightforward repair. However,
                internal steel tank corrosion cannot be patched safely. Use this
                comparison to prepare informed questions for the servicing
                plumber:
              </p>

              <div className="mt-7 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="px-4 py-3.5 font-bold">Factor</th>
                      <th className="px-4 py-3.5 font-bold">
                        Typically Repairable
                      </th>
                      <th className="px-4 py-3.5 font-bold">
                        Often Warrants Replacement
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {REPAIR_VS_REPLACE_ROWS.map((row) => (
                      <tr key={row.factor} className="align-top">
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          {row.factor}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {row.repair}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {row.replace}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-900 p-6 text-white">
                <div className="max-w-lg">
                  <p className="text-base font-bold">
                    Unsure whether your leaking gas tank can be repaired?
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    Connect with an independent local Houston plumber to confirm
                    tank integrity and review upfront on-site options before
                    authorizing work.
                  </p>
                </div>
                <a
                  href="tel:+18775873986"
                  data-event="phone_click_gas_wh_mid"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-400"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call (877) 587-3986</span>
                </a>
              </div>
            </div>

            {/* H2 #4: How Our 24/7 Independent Houston Plumber Referral Works */}
            <div>
              <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                How Our 24/7 Independent Houston Plumber Referral Works
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
                PipeResque is an informational resource and local referral line
                built to help Houston homeowners quickly reach independent
                plumbing contractors—without searching dozens of outdated
                listings during a cold-water or leak emergency.
              </p>

              <ol className="mt-7 space-y-5">
                <li className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-black text-white">
                    1
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-950">
                      Call (877) 587-3986 or Submit Your ZIP Code
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Share your Houston-area ZIP code, whether your unit is in
                      the attic or garage, and any symptoms (pilot out, blinking
                      status code, or water in the drain pan).
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-black text-white">
                    2
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-950">
                      Connect Directly With an Independent Local Provider
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      The independent plumbing company confirms current
                      availability, scheduling windows, and diagnostic terms
                      directly with you based on your location and equipment.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-black text-white">
                    3
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-950">
                      Review Diagnosis, Pricing &amp; Code Scope Before Work Begins
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Before approving repairs or replacement, ask the servicing
                      plumber to confirm diagnostic fees, replacement parts,
                      attic drain pan or venting code items, and warranty terms.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-6 text-slate-600 sm:text-sm">
                    <strong className="text-slate-900">
                      Provider &amp; Pricing Disclosure:
                    </strong>{" "}
                    PipeResque does not directly employ plumbers, perform
                    repairs, set prices, or guarantee specific arrival times.
                    Service availability, arrival windows, licensing, permits,
                    pricing, and warranties are determined solely by the
                    independent plumbing contractor handling your request.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  24/7 Local Referral Line
                </p>
                <h3 className="mt-2 text-xl font-black">
                  Need Gas Water Heater Help Now?
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Connect directly with independent local Houston plumbers for
                  pilot light failures, gas control valves, and leaking tanks.
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>Thermocouple &amp; thermopile diagnostics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>Gas valve &amp; burner chamber service</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>Attic &amp; garage tank or tankless help</span>
                  </li>
                </ul>

                <a
                  href="tel:+18775873986"
                  data-event="phone_click_gas_wh_sidebar"
                  className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-400"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call (877) 587-3986</span>
                </a>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-slate-950">
                  Related Water Heater &amp; Gas Services
                </h3>
                <ul className="mt-4 space-y-3 text-sm">
                  <li>
                    <Link
                      href="/services/water-heater-repair"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      All Houston Water Heater Repair Services
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/services/tankless-water-heater"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Tankless Water Heater Repair &amp; Descaling
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/services/expansion-tank-repair"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Thermal Expansion Tank Repair Houston
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/services/gas-line-repair"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Gas Line Leak Testing &amp; Red-Tag Repair
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/services/emergency-plumbing"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      24-Hour Emergency Plumber Houston
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="text-lg font-bold text-slate-950">
                  Gas Water Heater Guides
                </h3>
                <ul className="mt-4 space-y-3 text-sm">
                  <li>
                    <Link
                      href="/blog/gas-water-heater-pilot-light-houston"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Pilot Light &amp; Thermocouple Troubleshooting
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/gas-smell-water-heater-shutoff-houston"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Gas Smell Near Water Heater: Shutoff Steps
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/attic-water-heater-code-requirements-houston"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Houston Attic Water Heater Code Rules
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/leaking-water-heater-bottom-houston"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Why a Water Heater Leaks From the Bottom
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/water-heater-sediment-flush-houston"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Houston Hard-Water Sediment Flush Guide
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-slate-950">
                  Greater Houston Areas Served
                </h3>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                  <Link
                    href="/service-areas/cypress"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    Cypress
                  </Link>
                  <Link
                    href="/service-areas/katy"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    Katy
                  </Link>
                  <Link
                    href="/service-areas/sugar-land"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    Sugar Land
                  </Link>
                  <Link
                    href="/service-areas/pearland"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    Pearland
                  </Link>
                  <Link
                    href="/service-areas/memorial-city"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    Memorial City
                  </Link>
                  <Link
                    href="/service-areas/richmond"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    Richmond
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Scannable FAQ Accordion (JSON-LD already emitted via PlumbingJsonLd) */}
      <FAQSection
        faqs={GAS_WATER_HEATER_FAQS}
        pagePath={PAGE_PATH}
        title="Gas Water Heater Repair FAQs (Houston, TX)"
        subtitle="Common questions about pilot light shutdowns, gas odor safety, attic water heater code requirements, and local repair referrals."
        includeSchema={false}
        phoneEvent="phone_click_gas_wh_faq"
        background="muted"
      />

      {/* Callback Form */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="container-custom max-w-5xl">
          <LeadSmartEmbedSection
            variant="full-form"
            eyebrow="24/7 Local Referral"
            heading="Request Gas Water Heater Repair Help in Houston"
            id="request-referral"
            phoneEvent="phone_click_service"
          />
        </div>
      </section>

      <CTA />
      <Footer />
    </main>
  );
}
