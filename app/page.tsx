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

const HOME_TITLE = "24/7 Emergency Plumber Houston TX | PipeResque Dispatch";
const HOME_DESCRIPTION =
  "Burst pipe, slab leak, sewer backup, or water heater failure in Greater Houston? Connect 24/7 with an independent local plumber. Call (877) 587-3986.";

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
          alt: "PipeResque 24/7 Emergency Plumbing in Greater Houston, TX",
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

const CORE_SERVICES = [
  {
    number: "01",
    title: "Water Heaters",
    description:
      "Standard gas/electric tank and tankless repair, pilot lights, leaking attic drain pans, and same-day replacement.",
    href: "/services/gas-water-heater-repair",
    icon: Flame,
    spanClass: "lg:col-span-2",
  },
  {
    number: "02",
    title: "Water & Sewer Lines",
    description:
      "Main water and sewer line repair, trenchless replacement, clay-soil backups, and HD sewer camera inspections.",
    href: "/services/sewer-line-repair",
    icon: Wrench,
    spanClass: "lg:col-span-2",
  },
  {
    number: "03",
    title: "Under-Slab Repairs & Leak Detection",
    description:
      "Non-invasive acoustic slab leak detection, electronic pinpointing, and overhead PEX or copper repiping.",
    href: "/services/slab-leak-repair",
    icon: Droplets,
    spanClass: "lg:col-span-2",
  },
  {
    number: "04",
    title: "Drain Cleaning & Hydro-Jetting",
    description:
      "Fast clearing for clogged kitchen and bath drains, yard drains, oak tree roots, and high-pressure hydro-jetting.",
    href: "/services/drain-cleaning",
    icon: Waves,
    spanClass: "lg:col-span-3",
  },
  {
    number: "05",
    title: "General & Gas Plumbing",
    description:
      "Burst pipe shutoffs, garbage disposals, showers and tubs, natural gas line leak repair, and CenterPoint red-tag safety inspections.",
    href: "/services/gas-line-repair",
    icon: ShieldCheck,
    spanClass: "lg:col-span-3",
  },
] as const;

const COMPARISON_ROWS = [
  {
    feature: "How You Reach a Plumber",
    piperesque: { ok: true, label: "1-tap direct local call" },
    franchise: { ok: false, label: "Multi-department phone trees" },
    forms: { ok: false, label: "Slow forms & delayed callbacks" },
  },
  {
    feature: "24/7 Nights, Weekends & Holidays",
    piperesque: { ok: true, label: "24/7/365 live dispatch" },
    franchise: { ok: false, label: "Limited holiday slots" },
    forms: { ok: false, label: "Next-business-day follow-up" },
  },
  {
    feature: "Privacy & Spam Protection",
    piperesque: { ok: true, label: "Single local match" },
    franchise: { ok: true, label: "One company" },
    forms: { ok: false, label: "Shared across multiple lists" },
  },
  {
    feature: "Greater Houston Suburb Coverage",
    piperesque: { ok: true, label: "16 Houston & suburb hubs" },
    franchise: { ok: true, label: "Higher travel fees outside loop" },
    forms: { ok: false, label: "Unverified local coverage" },
  },
  {
    feature: "Pricing & Scope Clarity",
    piperesque: { ok: true, label: "Reviewed on-site before work" },
    franchise: { ok: false, label: "Large corporate overhead" },
    forms: { ok: false, label: "Inconsistent blind quotes" },
  },
] as const;

const GREATER_HOUSTON_AREAS = [
  { name: "Houston", href: "/services/emergency-plumbing" },
  { name: "Katy", href: "/service-areas/katy" },
  { name: "Cypress", href: "/service-areas/cypress" },
  { name: "Sugar Land", href: "/service-areas/sugar-land" },
  { name: "Atascocita", href: "/service-areas" },
  { name: "Baytown", href: "/service-areas/baytown" },
  { name: "Bellaire", href: "/service-areas/bellaire" },
  { name: "Clear Lake", href: "/areas/clear-lake" },
  { name: "Conroe", href: "/service-areas" },
  { name: "Deer Park", href: "/service-areas/deer-park" },
  { name: "Friendswood", href: "/service-areas/friendswood" },
  { name: "Fulshear", href: "/service-areas" },
  { name: "Pasadena", href: "/service-areas/pasadena" },
  { name: "Pearland", href: "/service-areas/pearland" },
  { name: "Spring", href: "/location/spring/drain-cleaning" },
  { name: "The Woodlands", href: "/service-areas/the-woodlands" },
] as const;

const HOMEOWNER_REVIEWS = [
  {
    name: "Marcus D.",
    location: "Cypress, TX (77429)",
    service: "Main Sewer Line Backup",
    quote:
      "Both downstairs tubs backed up at 9 PM on a Sunday. One call connected us with a local Cypress plumber who scoped the cleanout, hydro-jetted the oak roots, and restored flow that night.",
  },
  {
    name: "Elena R.",
    location: "Katy, TX (77494)",
    service: "Under-Slab Hot Water Leak",
    quote:
      "Our tile floor felt warm and the street meter was spinning. The technician pinpointed the copper slab leak acoustically and walked us through an overhead PEX reroute without jackhammering our kitchen.",
  },
  {
    name: "David T.",
    location: "Sugar Land, TX (77479)",
    service: "Attic Gas Water Heater Leak",
    quote:
      "Water started dripping into our attic drain pan before a holiday weekend. No forms or waiting—we spoke to a live dispatcher, got upfront on-site options, and had hot water back the same afternoon.",
  },
] as const;

const HOME_FAQS = [
  {
    question: "Are local plumbers really available 24/7 including holidays?",
    answer:
      "Yes. Calling (877) 587-3986 connects Greater Houston homeowners 24/7/365—including nights, weekends, freeze events, and holidays—with independent local plumbers accepting emergency dispatch in your area.",
  },
  {
    question: "Are the plumbers licensed and insured in Texas?",
    answer:
      "PipeResque connects callers with independent local plumbing professionals serving Greater Houston. You can confirm the servicing contractor's Texas plumbing license, insurance, and warranty terms directly before authorizing any repair.",
  },
  {
    question: "What happens when I call for an emergency?",
    answer:
      "You speak directly with dispatch—no long web forms or automated dead ends. Share your ZIP code and plumbing issue to confirm live local technician availability, estimated arrival window, and on-site diagnostic terms.",
  },
  {
    question: "Is there any cost to call PipeResque?",
    answer:
      "No. Calling PipeResque is free with zero obligation. All diagnostic fees, repair estimates, and installation pricing are reviewed directly with you by the independent local plumber before work starts.",
  },
] as const;

export default function HomePage() {
  const graphSchema = buildPageGraphSchema({
    pageUrl: "https://www.piperesque.com/",
    pageName: HOME_TITLE,
    description: HOME_DESCRIPTION,
    serviceName: "24/7 Emergency Plumbing Dispatch in Greater Houston, TX",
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

      {/* 1. CLEAN 3-ZONE STICKY HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-white"
          >
            Pipe<span className="text-orange-500">Resque</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex"
          >
            <a
              href="#services"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white hover:underline underline-offset-4"
            >
              Services
            </a>
            <a
              href="#areas"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white hover:underline underline-offset-4"
            >
              Areas
            </a>
            <a
              href="#reviews"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white hover:underline underline-offset-4"
            >
              Reviews
            </a>
            <a
              href="#faq"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white hover:underline underline-offset-4"
            >
              FAQ
            </a>
          </nav>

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
        {/* 2. HERO SECTION (60-SECOND CLARITY) */}
        <section className="bg-slate-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-orange-400 sm:text-sm">
                    24/7 Emergency Dispatch · Houston, TX
                  </p>

                  <h1 className="mt-4 max-w-2xl text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.3rem]">
                    24/7 Emergency Plumbing in Houston — Fast Local Dispatch
                  </h1>

                  <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                    Burst pipes, slab leaks, sewer backups, or water heater
                    failures. Connect directly with a licensed local plumber—no
                    forms or waiting.
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <a
                      href={`tel:${siteConfig.phone}`}
                      data-tracked-call="true"
                      data-event="phone_click_hero"
                      aria-label={`Tap to Call 24/7 Now at ${siteConfig.phoneDisplay}`}
                      className="inline-flex min-h-[58px] items-center justify-center gap-3 whitespace-nowrap rounded-xl bg-orange-600 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-orange-600/30 transition-all duration-150 hover:bg-orange-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 sm:text-lg"
                    >
                      <Phone className="h-5 w-5 shrink-0 fill-white" aria-hidden="true" />
                      <span>Tap to Call 24/7 Now</span>
                    </a>

                    <span className="font-mono text-sm font-bold tabular-nums text-slate-200 sm:pl-2">
                      {siteConfig.phoneDisplay}
                    </span>
                  </div>

                  {/* Clean Unboxed Trust Markers */}
                  <p className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-300 sm:text-sm">
                    <span>24/7/365 Including Holidays</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>Licensed &amp; Insured Pros</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>Upfront Dispatch</span>
                  </p>
                </div>

                {/* Brief Emergency Safety Reminder */}
                <div className="mt-8 border-t border-slate-800 pt-5 text-xs leading-5 text-slate-400">
                  <strong className="font-semibold text-slate-200">
                    Safety First:
                  </strong>{" "}
                  Close your main water shutoff valve for active flooding. If
                  you smell natural gas, evacuate immediately and call
                  CenterPoint Energy (713-659-2111) or 911 before requesting a
                  plumber.
                </div>
              </div>

              <div className="lg:col-span-5">
                <DispatchAvailabilityChecker />
              </div>
            </div>
          </div>
        </section>

        {/* 3. CORE PLUMBING SERVICES GRID (5 SCANNABLE BENTO CARDS) */}
        <section id="services" className="bg-white py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  Core Plumbing Services
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Full-Service Emergency &amp; Residential Plumbing Across Houston
                </h2>
              </div>

              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline"
              >
                <span>Browse all services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
              {CORE_SERVICES.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.title}
                    className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-colors hover:border-slate-300 hover:bg-white ${service.spanClass}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-400">
                          {service.number}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-extrabold leading-snug text-slate-900">
                        <Link href={service.href} className="hover:text-orange-600">
                          {service.title}
                        </Link>
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                      <a
                        href={`tel:${siteConfig.phone}`}
                        data-tracked-call="true"
                        data-event="phone_click_service"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-orange-700"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 fill-white" aria-hidden="true" />
                        <span>Call Now</span>
                      </a>

                      <Link
                        href={service.href}
                        className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                      >
                        <span>Details</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. WHY HOMEOWNERS CALL PIPERESQUE (COMPARISON VS. BIG FRANCHISES) */}
        <section className="border-y border-slate-200 bg-slate-50 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  Why Homeowners Call PipeResque
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Direct Local Help Without Big-Franchise Friction
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Skip multi-service call trees and slow quote forms—connect
                  straight to a licensed Greater Houston plumber in one tap.
                </p>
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

            <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-5 py-4 font-bold text-slate-700">
                      Comparison Point
                    </th>
                    <th className="bg-slate-900 px-5 py-4 font-extrabold text-white">
                      PipeResque
                    </th>
                    <th className="bg-slate-50 px-5 py-4 font-bold text-slate-700">
                      Giant Multi-Service Franchises
                    </th>
                    <th className="bg-slate-50 px-5 py-4 font-bold text-slate-700">
                      Slow Quote Forms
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
                          {row.forms.ok ? (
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
                          <span>{row.forms.label}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 5. GREATER HOUSTON SERVICE AREAS STRIP (16 COMMUNITIES) */}
        <section id="areas" className="bg-white py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  Greater Houston Service Areas
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Local Emergency Plumbers Across 16 Houston Communities
                </h2>
              </div>

              <Link
                href="/service-areas"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline"
              >
                <span>View full area directory</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {GREATER_HOUSTON_AREAS.map((area) => (
                <Link
                  key={area.name}
                  href={area.href}
                  className="group flex min-h-[46px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 transition-colors hover:border-slate-900 hover:bg-white hover:text-orange-600"
                >
                  <span className="inline-flex items-center gap-2 truncate">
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
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CUSTOMER REVIEWS + SHORT FAQ */}
        <section
          id="reviews"
          className="border-t border-slate-200 bg-slate-50 py-16 md:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-wide text-orange-600">
                Local Homeowner Experiences
              </p>
              <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Trusted During Late-Night Leaks &amp; Weekend Backups
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {HOMEOWNER_REVIEWS.map((review) => (
                <figure
                  key={review.name}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <div
                      className="flex items-center gap-0.5 text-orange-500"
                      aria-label="5 out of 5 stars"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-orange-500"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <blockquote className="mt-3 text-sm leading-6 text-slate-700">
                      &ldquo;{review.quote}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span className="font-bold text-slate-900">{review.name}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{review.location}</span>
                    <div className="mt-0.5 font-medium text-slate-600">
                      {review.service}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>

            {/* 4-Question FAQ */}
            <div id="faq" className="mx-auto mt-16 max-w-3xl">
              <div className="text-center">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  Quick Answers
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Emergency Plumbing FAQs
                </h2>
              </div>

              <div className="mt-8">
                <HomeFaqAccordion items={HOME_FAQS} />
              </div>

              <div className="mt-8 rounded-2xl bg-slate-900 p-6 text-center text-white sm:p-8">
                <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  Dealing With a Plumbing Emergency Right Now?
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-300">
                  Tap once to connect directly with 24/7 local Greater Houston
                  plumbing dispatch—no forms, no waiting.
                </p>
                <a
                  href={`tel:${siteConfig.phone}`}
                  data-tracked-call="true"
                  data-event="phone_click_footer"
                  className="mt-5 inline-flex min-h-[54px] items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-orange-600 px-8 py-3.5 text-base font-extrabold text-white shadow-lg shadow-orange-600/25 transition-colors hover:bg-orange-700"
                >
                  <Phone className="h-5 w-5 shrink-0 fill-white" aria-hidden="true" />
                  <span>Tap to Call {siteConfig.phoneDisplay} Now</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. CLEAN FOOTER WITH REFERRAL DISCLOSURE */}
      <footer className="border-t border-slate-800 bg-slate-900 pb-24 pt-12 text-slate-300 md:pb-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-800 pb-8 md:flex-row md:items-center">
            <div>
              <p className="text-lg font-extrabold tracking-tight text-white">
                Pipe<span className="text-orange-500">Resque</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                24/7 Emergency Dispatch · Greater Houston, TX ·{" "}
                <a
                  href={`tel:${siteConfig.phone}`}
                  className="font-mono font-semibold text-white hover:text-orange-400"
                >
                  {siteConfig.phoneDisplay}
                </a>
              </p>
            </div>

            <nav
              aria-label="Footer links"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300"
            >
              <Link href="/about" className="hover:text-white hover:underline">
                About
              </Link>
              <Link href="/service-areas" className="hover:text-white hover:underline">
                Service Areas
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
              PipeResque connects homeowners in Greater Houston with independent
              licensed plumbing providers. Availability, response times,
              licensing, pricing, and warranties are provided directly by the
              independent contractor handling your request. ©{" "}
              {new Date().getFullYear()} PipeResque.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}