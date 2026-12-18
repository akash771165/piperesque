import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Droplets,
  Flame,
  MapPin,
  Phone,
  ShieldCheck,
  Waves,
  Wrench,
} from "lucide-react";

import DispatchAvailabilityChecker from "@/components/home/DispatchAvailabilityChecker";
import HomeFaqAccordion from "@/components/home/HomeFaqAccordion";
import { siteConfig } from "@/lib/config/site";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";

const HOME_TITLE = "Houston Emergency Plumbing Referrals | PipeResque";
const HOME_DESCRIPTION =
  "Need plumbing help in Greater Houston? Call PipeResque to ask about a referral to an independent plumbing provider. Provider availability and terms vary.";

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
          alt: "PipeResque plumbing referral service in Greater Houston, Texas",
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
      "Learn about common tank and tankless water heater issues, repair options, and questions to ask an independent provider.",
    href: "/services/gas-water-heater-repair",
    icon: Flame,
    spanClass: "lg:col-span-2",
  },
  {
    number: "02",
    title: "Water & Sewer Lines",
    description:
      "Explore common water and sewer line problems, inspection options, and questions to discuss with a plumbing provider.",
    href: "/services/sewer-line-repair",
    icon: Wrench,
    spanClass: "lg:col-span-2",
  },
  {
    number: "03",
    title: "Under-Slab Repairs & Leak Detection",
    description:
      "Information about slab leaks, leak detection, and repair options offered by independent plumbing providers.",
    href: "/services/slab-leak-repair",
    icon: Droplets,
    spanClass: "lg:col-span-2",
  },
  {
    number: "04",
    title: "Drain Cleaning & Hydro-Jetting",
    description:
      "Read about drain blockages, common inspection methods, and options to discuss with an independent provider.",
    href: "/services/drain-cleaning",
    icon: Waves,
    spanClass: "lg:col-span-3",
  },
  {
    number: "05",
    title: "General & Gas Plumbing",
    description:
      "Guides to common plumbing and gas-line issues. For a suspected gas leak, leave the area and call emergency services or your gas utility first.",
    href: "/services/gas-line-repair",
    icon: ShieldCheck,
    spanClass: "lg:col-span-3",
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

const HOME_FAQS = [
  {
    question: "Is PipeResque a plumbing contractor?",
    answer:
      "No. PipeResque is a referral service, not a plumbing contractor. Calling the referral line lets you ask whether an independent provider serving your area is available.",
  },
  {
    question: "How do I confirm a provider is right for my job?",
    answer:
      "Ask the provider who would perform the work, confirm the provider's Texas license and insurance, and review the scope, price, timing, and warranty directly before authorizing work.",
  },
  {
    question: "What happens when I call?",
    answer:
      "Share your ZIP code and plumbing issue with the referral line. If a participating independent provider is available, ask them directly about coverage, qualifications, response time, and service terms.",
  },
  {
    question: "Does a call guarantee a provider or a response time?",
    answer:
      "No. Provider participation and availability can change. Any service, diagnosis, price, and response-time details come from the independent provider, who you can choose whether to hire.",
  },
] as const;

export default function HomePage() {
  const graphSchema = buildPageGraphSchema({
    pageUrl: "https://www.piperesque.com/",
    pageName: HOME_TITLE,
    description: HOME_DESCRIPTION,
    serviceName: "Emergency Plumbing Referrals in Greater Houston, TX",
    serviceType: "Plumbing Referral Service",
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
              href="#how-it-works"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white hover:underline underline-offset-4"
            >
              How it works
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
                    Plumbing referrals · Houston, TX
                  </p>

                  <h1 className="mt-4 max-w-2xl text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.3rem]">
                    Plumbing Help in Houston, TX
                  </h1>

                  <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                    PipeResque is a referral service. Call to ask whether an
                    independent plumbing provider may be available for your ZIP
                    code and issue. The provider confirms service, credentials,
                    pricing, and timing directly.
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <a
                      href={`tel:${siteConfig.phone}`}
                      data-tracked-call="true"
                      data-event="phone_click_hero"
                      aria-label={`Call PipeResque at ${siteConfig.phoneDisplay}`}
                      className="inline-flex min-h-[58px] items-center justify-center gap-3 whitespace-nowrap rounded-xl bg-orange-600 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-orange-600/30 transition-all duration-150 hover:bg-orange-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 sm:text-lg"
                    >
                      <Phone className="h-5 w-5 shrink-0 fill-white" aria-hidden="true" />
                      <span>Call PipeResque</span>
                    </a>

                    <span className="font-mono text-sm font-bold tabular-nums text-slate-200 sm:pl-2">
                      {siteConfig.phoneDisplay}
                    </span>
                  </div>

                  {/* Clean Unboxed Trust Markers */}
                  <p className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-300 sm:text-sm">
                    <span>Independent providers</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>Provider details confirmed directly</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>Referral line</span>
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
                  Plumbing guides for common Houston-area issues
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

        {/* 4. HOW THE REFERRAL WORKS */}
        <section
          id="how-it-works"
          className="border-y border-slate-200 bg-slate-50 py-16 md:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  How it works
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  A referral line for plumbing requests
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  PipeResque does not perform plumbing work. Independent
                  providers decide whether they can take a request and set their
                  own service terms.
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

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "1. Share the basics",
                  description:
                    "Call and share your ZIP code and plumbing issue so the request can be routed appropriately.",
                },
                {
                  title: "2. Check provider availability",
                  description:
                    "A participating independent provider may be available. Coverage and response time are not guaranteed.",
                },
                {
                  title: "3. Review before hiring",
                  description:
                    "Confirm the contractor, license, insurance, scope, price, and timing directly before authorizing work.",
                },
              ].map((step) => (
                <article
                  key={step.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <h3 className="font-extrabold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {step.description}
                  </p>
                </article>
              ))}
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
                  Plumbing referral information across Greater Houston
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

        {/* 6. FAQ */}
        <section
          id="faq"
          className="border-t border-slate-200 bg-slate-50 py-16 md:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
              <div className="text-center">
                <p className="text-xs font-bold tracking-wide text-orange-600">
                  Frequently asked questions
                </p>
                <h2 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Before you call
                </h2>
              </div>

              <div className="mt-8">
                <HomeFaqAccordion items={HOME_FAQS} />
              </div>

              <div className="mt-8 rounded-2xl bg-slate-900 p-6 text-center text-white sm:p-8">
                <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  Need plumbing help in Greater Houston?
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-300">
                  Call the referral line with your ZIP code and issue. Provider
                  availability and service terms are confirmed directly by the
                  independent provider.
                </p>
                <a
                  href={`tel:${siteConfig.phone}`}
                  data-tracked-call="true"
                  data-event="phone_click_footer"
                  className="mt-5 inline-flex min-h-[54px] items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-orange-600 px-8 py-3.5 text-base font-extrabold text-white shadow-lg shadow-orange-600/25 transition-colors hover:bg-orange-700"
                >
                  <Phone className="h-5 w-5 shrink-0 fill-white" aria-hidden="true" />
                  <span>Call {siteConfig.phoneDisplay}</span>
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
                Plumbing referral line · Greater Houston, TX ·{" "}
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
              PipeResque is a plumbing referral service that may connect homeowners
              with independent providers in Greater Houston. Provider availability, credentials, response times, pricing, and warranties
              must be confirmed directly with the independent contractor. ©{" "}
              {new Date().getFullYear()} PipeResque.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
