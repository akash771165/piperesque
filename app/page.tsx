import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Droplets,
  Flame,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Waves,
  Wrench,
  X,
} from "lucide-react";

import DispatchAvailabilityChecker from "@/components/home/DispatchAvailabilityChecker";
import HomeFaqAccordion from "@/components/home/HomeFaqAccordion";
import { siteConfig } from "@/lib/config/site";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";

const HOME_TITLE = "Houston 24/7 Emergency Plumber | PipeResque Local Dispatch";
const HOME_DESCRIPTION =
  "Burst pipes, sewer backups, or water heater leaks in Greater Houston? Tap once to speak directly with a licensed local 24/7 Houston plumber now.";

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

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Tap to Call 24/7",
    description:
      "Speak directly with a live local dispatcher—no bots, no callbacks hours later, and no long intake forms.",
  },
  {
    number: "02",
    title: "Upfront Dispatch",
    description:
      "Get matched immediately with a licensed, background-checked Houston plumber positioned near your ZIP code.",
  },
  {
    number: "03",
    title: "Fast Fix Guaranteed",
    description:
      "Your technician arrives stocked with commercial diagnostics and repair parts to solve the emergency on the first visit.",
  },
] as const;

const CORE_SERVICES = [
  {
    title: "Sewer Line Repair & Backup",
    description:
      "Raw sewage backing up or gurgling drains? Fast main cleanout clearing, HD camera diagnostics, and trenchless repair.",
    href: "/services/sewer-line-repair",
    icon: Wrench,
  },
  {
    title: "Emergency Leak Detection & Burst Pipes",
    description:
      "Stop active flooding, pinpoint hidden under-slab copper leaks acoustically, and repair burst attic or wall lines fast.",
    href: "/services/slab-leak-repair",
    icon: Droplets,
  },
  {
    title: "Clogged Drain & Hydro-Jetting",
    description:
      "Clear stubborn kitchen grease, bathroom backups, and Houston tree roots with motorized augers and high-pressure jetting.",
    href: "/services/drain-cleaning",
    icon: Waves,
  },
  {
    title: "Water Heater Repair & Replacement",
    description:
      "Restore hot water fast for pilot light failures, leaking attic drain pans, failed gas valves, and tankless systems.",
    href: "/services/gas-water-heater-repair",
    icon: Flame,
  },
] as const;

const COMPARISON_ROWS = [
  {
    feature: "Direct 1-Click Phone Call",
    piperesque: { ok: true, label: "Instant live call" },
    franchise: { ok: false, label: "Phone trees & queues" },
    directory: { ok: false, label: "Multi-step forms" },
  },
  {
    feature: "Zero Spam Quotes or Resale Calls",
    piperesque: { ok: true, label: "1 local match" },
    franchise: { ok: true, label: "Single brand" },
    directory: { ok: false, label: "Sold to 4–8 callers" },
  },
  {
    feature: "24/7 Night & Weekend Dispatch",
    piperesque: { ok: true, label: "24/7 / 365 CST" },
    franchise: { ok: false, label: "Limited after-hours" },
    directory: { ok: false, label: "Next-day callbacks" },
  },
  {
    feature: "Local Greater Houston Coverage",
    piperesque: { ok: true, label: "Houston + suburbs" },
    franchise: { ok: true, label: "Metro hubs only" },
    directory: { ok: false, label: "Unvetted listings" },
  },
  {
    feature: "Upfront On-Site Pricing Review",
    piperesque: { ok: true, label: "Before work starts" },
    franchise: { ok: false, label: "High dispatch markups" },
    directory: { ok: false, label: "Varies widely" },
  },
] as const;

const LOCAL_SERVICE_AREAS = [
  { name: "Houston", zips: "77002–77098", href: "/areas/houston-metro" },
  { name: "Katy", zips: "77449, 77450, 77494", href: "/service-areas/katy" },
  { name: "Cypress", zips: "77410, 77429, 77433", href: "/service-areas/cypress" },
  { name: "Spring", zips: "77373, 77379, 77386", href: "/location/spring/drain-cleaning" },
  { name: "Pearland", zips: "77581, 77584", href: "/service-areas/pearland" },
  { name: "Sugar Land", zips: "77478, 77479, 77498", href: "/service-areas/sugar-land" },
  { name: "Pasadena", zips: "77502–77506", href: "/service-areas/pasadena" },
  { name: "The Woodlands", zips: "77380–77389", href: "/service-areas/the-woodlands" },
] as const;

const HOME_FAQS = [
  {
    question: "How fast can a plumber arrive?",
    answer:
      "Most emergency dispatches across Houston, Katy, Cypress, Sugar Land, and The Woodlands connect within minutes, with typical technician arrival windows of 35–60 minutes depending on your ZIP code, live traffic, and active weather conditions.",
  },
  {
    question: "Are plumbers licensed and insured?",
    answer:
      "PipeResque connects homeowners with independent, locally operating Greater Houston plumbing contractors who carry Texas plumbing credentials and insurance. You can verify the assigned contractor's license number and warranty terms directly on the phone or before approving work.",
  },
  {
    question: "Do you charge extra for nights or weekends?",
    answer:
      "Emergency plumbing rates and any after-hours or weekend dispatch fees are set transparently by the independent local plumber handling your call. Your technician reviews the diagnostic fee and exact repair scope with you upfront before any paid work begins.",
  },
  {
    question: "Is there any fee to call?",
    answer:
      "No. Calling PipeResque at (877) 587-3986 is completely free with zero obligation—you only pay the independent local plumbing contractor if you choose to authorize their on-site diagnostic or repair quote.",
  },
] as const;

export default function HomePage() {
  const graphSchema = buildPageGraphSchema({
    pageUrl: "https://www.piperesque.com/",
    pageName: HOME_TITLE,
    description: HOME_DESCRIPTION,
    serviceName: "24/7 Emergency Plumber Dispatch in Greater Houston, TX",
    serviceType: "Emergency Plumbing Repair & Local Referral",
    areaServedName: "Greater Houston",
    breadcrumbs: [{ name: "Home", url: "https://www.piperesque.com/" }],
    faqs: [...HOME_FAQS],
  });

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLdSafe(graphSchema) }}
      />

      {/* 1. STICKY DISTRACTION-FREE TOP HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="whitespace-nowrap shrink-0 text-xl font-extrabold tracking-tight text-white"
          >
            Pipe<span className="text-orange-500">Resque</span>
          </Link>

          <p className="hidden whitespace-nowrap text-xs font-semibold text-slate-300 md:block">
            24/7 Live Dispatch · Houston, TX
          </p>

          <a
            href={`tel:${siteConfig.phone}`}
            data-tracked-call="true"
            data-event="phone_click_header"
            aria-label={`Call Now: ${siteConfig.phoneDisplay}`}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm shadow-orange-600/25 transition-colors duration-150 hover:bg-orange-700 active:scale-[0.99] sm:px-5 sm:text-sm"
          >
            <Phone className="h-4 w-4 shrink-0 fill-white" aria-hidden="true" />
            <span>Call Now: {siteConfig.phoneDisplay}</span>
          </a>
        </div>
      </header>

      <main>
        {/* 2. HERO SECTION (ABOVE THE FOLD — 5-SECOND RULE) */}
        <section className="bg-slate-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-10">
              {/* Left Focal Value Proposition */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-200 sm:text-sm">
                    <Star
                      className="h-4 w-4 shrink-0 fill-orange-500 text-orange-500"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">
                      4.9/5 Rated Local Houston Emergency Plumbers
                    </span>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span className="text-orange-400">60-Min Response</span>
                  </p>

                  <h1 className="mt-5 max-w-2xl text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
                    Houston 24/7 Emergency Plumber — Dispatched in Minutes.
                  </h1>

                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300 sm:text-xl">
                    Burst pipes, sewer backups, or water heater leaks? Tap once to
                    speak directly with a licensed local plumber now.
                  </p>

                  {/* Primary Thumb-Friendly Call Action */}
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <a
                      href={`tel:${siteConfig.phone}`}
                      data-tracked-call="true"
                      data-event="phone_click_hero"
                      aria-label={`Tap to Call 24/7 Dispatch at ${siteConfig.phoneDisplay}`}
                      className="inline-flex min-h-[58px] items-center justify-center gap-3 whitespace-nowrap rounded-xl bg-orange-600 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-orange-600/30 transition-all duration-150 hover:bg-orange-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 sm:text-lg"
                    >
                      <Phone className="h-5 w-5 shrink-0 fill-white" aria-hidden="true" />
                      <span>Tap to Call 24/7 Dispatch</span>
                    </a>

                    <span className="font-mono text-sm font-bold tabular-nums text-slate-200 sm:pl-2">
                      {siteConfig.phoneDisplay}
                    </span>
                  </div>

                  {/* Clean Unboxed Trust Line */}
                  <p className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-300 sm:text-sm">
                    <span>No Forms</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>Free Phone Estimate</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>Licensed &amp; Insured</span>
                  </p>
                </div>

                {/* Calm Pre-Call Safety Note */}
                <div className="mt-8 border-t border-slate-800 pt-5 text-xs leading-5 text-slate-400">
                  <strong className="font-semibold text-slate-200">
                    Active leak or gas odor?
                  </strong>{" "}
                  Close your main water shutoff valve to limit water damage. If
                  you smell natural gas, evacuate first and call CenterPoint
                  Energy (713-659-2111) or 911 before requesting a plumber.
                </div>
              </div>

              {/* Right Interactive Instant Dispatch Availability Checker */}
              <div className="lg:col-span-5">
                <DispatchAvailabilityChecker />
              </div>
            </div>
          </div>
        </section>

        {/* 3. HOW IT WORKS — 3-STEP VISUAL STRIP */}
        <section className="border-b border-slate-200 bg-slate-50 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-wide text-orange-600">
                Simple 3-Step Dispatch
              </p>
              <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                From Plumbing Emergency to Local Technician in One Call
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <p className="font-mono text-sm font-bold tabular-nums text-orange-600">
                    {step.number}.
                  </p>
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. CORE EMERGENCY SERVICES — 4 SCANNABLE CARDS */}
        <section className="bg-white py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  24/7 Emergency Services
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Critical Houston Plumbing Repairs Handled Day or Night
                </h2>
              </div>

              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline"
              >
                <span>View all services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_SERVICES.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.title}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-colors hover:border-slate-300 hover:bg-white"
                  >
                    <div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>

                      <h3 className="mt-4 text-lg font-extrabold leading-snug text-slate-900">
                        <Link href={service.href} className="hover:text-orange-600">
                          {service.title}
                        </Link>
                      </h3>

                      <p className="mt-2.5 text-sm leading-6 text-slate-600">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
                      <a
                        href={`tel:${siteConfig.phone}`}
                        data-tracked-call="true"
                        data-event="phone_click_service"
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-orange-700"
                      >
                        <Phone className="h-4 w-4 shrink-0 fill-white" aria-hidden="true" />
                        <span>Call for Service</span>
                      </a>

                      <Link
                        href={service.href}
                        className="inline-flex w-full items-center justify-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                      >
                        <span>Repair details</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. WHY HOMEOWNERS CHOOSE PIPERESQUE — 3-COLUMN COMPARISON TABLE */}
        <section className="border-y border-slate-200 bg-slate-50 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  Why Homeowners Choose PipeResque
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Faster Than Big Franchises. Cleaner Than Lead Directories.
                </h2>
              </div>

              <a
                href={`tel:${siteConfig.phone}`}
                data-tracked-call="true"
                data-event="phone_click_content"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-orange-700"
              >
                <Phone className="h-4 w-4 shrink-0 fill-white" aria-hidden="true" />
                <span>Call {siteConfig.phoneDisplay}</span>
              </a>
            </div>

            <div className="mt-9 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-5 py-4 font-bold text-slate-700">
                      What Matters in an Emergency
                    </th>
                    <th className="bg-slate-900 px-5 py-4 font-extrabold text-white">
                      PipeResque
                    </th>
                    <th className="bg-slate-50 px-5 py-4 font-bold text-slate-700">
                      National Franchises
                    </th>
                    <th className="bg-slate-50 px-5 py-4 font-bold text-slate-700">
                      Lead Directories
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {row.feature}
                      </td>
                      <td className="bg-slate-900/[0.03] px-5 py-4 font-bold text-slate-900">
                        <span className="inline-flex items-center gap-2">
                          <Check
                            className="h-4 w-4 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                          <span>{row.piperesque.label}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          {row.franchise.ok ? (
                            <Check
                              className="h-4 w-4 shrink-0 text-slate-500"
                              aria-hidden="true"
                            />
                          ) : (
                            <X
                              className="h-4 w-4 shrink-0 text-red-600"
                              aria-hidden="true"
                            />
                          )}
                          <span>{row.franchise.label}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          {row.directory.ok ? (
                            <Check
                              className="h-4 w-4 shrink-0 text-slate-500"
                              aria-hidden="true"
                            />
                          ) : (
                            <X
                              className="h-4 w-4 shrink-0 text-red-600"
                              aria-hidden="true"
                            />
                          )}
                          <span>{row.directory.label}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 6. LOCAL SERVICE AREAS GRID (SEO & TRUST) */}
        <section className="bg-white py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  Greater Houston Local Coverage
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Local Plumbers Ready Across Houston &amp; Nearby Suburbs
                </h2>
              </div>

              <Link
                href="/service-areas"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline"
              >
                <span>All Houston service areas</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {LOCAL_SERVICE_AREAS.map((area) => (
                <Link
                  key={area.name}
                  href={area.href}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition-colors hover:border-slate-900 hover:bg-white"
                >
                  <span className="inline-flex items-center justify-between gap-2 text-sm font-bold text-slate-900 group-hover:text-orange-600">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-orange-600"
                        aria-hidden="true"
                      />
                      <span className="truncate">{area.name}</span>
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-600"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1.5 font-mono text-[11px] tabular-nums text-slate-500">
                    ZIPs: {area.zips}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 7. SIMPLE FAQ ACCORDION (4 QUESTIONS) */}
        <section className="border-t border-slate-200 bg-slate-50 py-16 md:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-bold tracking-wide text-orange-600">
                Common Questions
              </p>
              <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Emergency Plumbing Dispatch FAQs
              </h2>
            </div>

            <div className="mt-8">
              <HomeFaqAccordion items={HOME_FAQS} />
            </div>

            <div className="mt-8 rounded-2xl bg-slate-900 p-6 text-center text-white sm:p-8">
              <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Need a Local Houston Plumber Right Now?
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-300">
                Skip the forms and voicemail queues. Tap once to speak directly
                with 24/7 local emergency plumbing dispatch.
              </p>
              <a
                href={`tel:${siteConfig.phone}`}
                data-tracked-call="true"
                data-event="phone_click_footer"
                className="mt-5 inline-flex min-h-[54px] items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-orange-600 px-8 py-3.5 text-base font-extrabold text-white shadow-lg shadow-orange-600/25 transition-colors hover:bg-orange-700"
              >
                <Phone className="h-5 w-5 shrink-0 fill-white" aria-hidden="true" />
                <span>Call {siteConfig.phoneDisplay} Now</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* 8. CLEAN FOOTER WITH AFFILIATE / REFERRAL DISCLOSURE */}
      <footer className="border-t border-slate-800 bg-slate-900 pb-24 pt-12 text-slate-300 md:pb-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-800 pb-8 md:flex-row md:items-center">
            <div>
              <p className="text-lg font-extrabold tracking-tight text-white">
                Pipe<span className="text-orange-500">Resque</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                24/7 Greater Houston Emergency Plumbing Referral ·{" "}
                <a
                  href={`tel:${siteConfig.phone}`}
                  className="font-mono font-semibold text-white hover:text-orange-400"
                >
                  {siteConfig.phoneDisplay}
                </a>
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300"
            >
              <Link href="/services" className="hover:text-white hover:underline">
                Services
              </Link>
              <Link href="/service-areas" className="hover:text-white hover:underline">
                Service Areas
              </Link>
              <Link
                href="/houston-plumbing-cost-guide"
                className="hover:text-white hover:underline"
              >
                Houston Cost Guide
              </Link>
              <Link href="/contact" className="hover:text-white hover:underline">
                Contact
              </Link>
              <Link href="/privacy-policy" className="hover:text-white hover:underline">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-white hover:underline">
                Terms
              </Link>
            </nav>
          </div>

          <div className="mt-6 flex items-start gap-2.5 text-xs leading-5 text-slate-400">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
              aria-hidden="true"
            />
            <p>
              PipeResque is a free 24/7 referral service connecting homeowners
              with independent licensed plumbing contractors in Greater Houston,
              TX. Availability, response times, licensing, pricing, and
              warranties are provided directly by the independent contractor
              handling your call. © {new Date().getFullYear()} PipeResque.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}