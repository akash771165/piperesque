import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { cities } from "@/lib/data/cities";
import { locationContent, locations } from "@/lib/data/locations";
import { services } from "@/lib/data/services";
import { siteConfig } from "@/lib/config/site";
import { getPageSeoOverride } from "@/lib/growth/closed-loop-store";
import { mergeCompliantFaqs } from "@/lib/seo/gsc-faqs";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CTASection from "@/components/sections/cta";
import NearbyCities from "@/components/sections/nearby-cities";
import BreadcrumbSchema from "@/components/seo/breadcrumb-schema";
import FAQSchema from "@/components/seo/faq-schema";
import LocalBusinessSchema from "@/components/seo/local-business-schema";
import EmergencyTriageBox from "@/components/seo/EmergencyTriageBox";
import PlumbingJsonLd from "@/components/seo/PlumbingJsonLd";
import ReferralLeadForm from "@/components/contact/referral-lead-form";

interface PageProps {
  params: Promise<{
    city: string;
  }>;
}

const primaryLocationSlugs = new Set(locations.map((loc) => loc.slug));
const coreLocationServices = new Set([
  "emergency-plumbing",
  "sewer-line-repair",
  "drain-cleaning",
  "leak-detection",
  "water-heater-repair",
  "pipe-repair",
]);

function getCityInfrastructureNote(cityName: string, slug: string, county: string): {
  soilAndWater: string;
  housingNote: string;
} {
  const rich = locationContent[slug];
  if (rich) {
    return {
      soilAndWater: rich.localSoilAndWater,
      housingNote: rich.housingProfile,
    };
  }

  return {
    soilAndWater: `Properties across ${cityName} and surrounding parts of ${county} frequently sit over expansive Gulf Coast clay and alluvial soils that shift seasonally, stressing slab water lines, sewer cleanouts, and main laterals.`,
    housingNote: `Whether servicing established 1960s–1980s ranch homes with cast-iron drains or newer ${county} subdivisions equipped with attic tank water heaters and PEX runs, independent local contractors tailor repairs to regional pipe materials and local code rules.`,
  };
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return cities.map((city) => ({
    city: city.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { city: citySlug } = await params;

  const city = cities.find((c) => c.slug === citySlug);

  if (!city) {
    notFound();
  }

  const isCypress = city.slug === "cypress";
  const seoOverride = getPageSeoOverride(`/service-areas/${city.slug}`);
  const pageTitle =
    seoOverride?.title ||
    (isCypress
      ? "Cypress TX Emergency Plumber | Sewer & Pipe Repair 24/7"
      : `24/7 Plumber & Plumbing Help in ${city.name}, TX`);
  const pageDescription =
    seoOverride?.description ||
    (isCypress
      ? "Sewer stoppage, burst pipe, or water line leak in Cypress, TX (77429, 77433)? Connect 24/7 with an independent local plumber now. Call (877) 587-3986."
      : `Need a plumber in ${city.name}, TX (${city.county})? Fast local response & same-day service from independent local technicians. Call (877) 587-3986 now.`);

  const canonical =
    seoOverride?.canonicalUrl || `${siteConfig.website}/service-areas/${city.slug}`;

  return {
    title: pageTitle,
    description: pageDescription,
    ...(seoOverride?.noindex
      ? { robots: { index: false, follow: true } }
      : {}),
    keywords: [
      `${city.name} plumber`,
      `${city.name} plumbing`,
      `${city.name} emergency plumber`,
      `${city.name} drain cleaning`,
      `${city.name} leak detection`,
      `${city.name} water heater repair`,
      ...(isCypress
        ? [
            "sewer stoppage cypress tx",
            "cypress tx sewer line repair",
            "sewer backup cypress tx",
            "24 hour plumber cypress tx",
          ]
        : []),
      "PipeResque",
    ],
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${pageTitle} | PipeResque`,
      description: pageDescription,
      url: canonical,
      siteName: siteConfig.company,
      type: "website",    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | PipeResque`,
      description: pageDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function CityPage({ params }: PageProps) {
  const { city: citySlug } = await params;

  const city = cities.find((c) => c.slug === citySlug);

  if (!city) {
    notFound();
  }

  const hasDedicatedLocationHubs = primaryLocationSlugs.has(city.slug);
  const infraNote = getCityInfrastructureNote(city.name, city.slug, city.county);
  const zipText = city.zipCodes.join(", ");

  const isCypress = city.slug === "cypress";
  const pagePath = `/service-areas/${city.slug}`;
  const baseFaqs = isCypress
    ? [
        {
          question:
            "What should I do first during a sewer stoppage or backup in Cypress, TX?",
          answer: `Stop running washers, dishwashers, showers, and toilets right away so wastewater cannot rise further in downstairs tubs, and avoid pouring caustic chemical drain cleaners into standing water. Call ${siteConfig.phoneDisplay} to connect 24/7 with an independent Cypress plumber who can check your backyard cleanout, run a sewer camera, and clear or repair the main line.`,
        },
        {
          question:
            "Why do main water line leaks and sewer stoppages happen so often in Cypress (77429 & 77433)?",
          answer:
            "Northwest Harris County sits on expansive clay soil that swells after Gulf Coast rains and shrinks during summer droughts. That seasonal movement shifts buried sewer laterals and main water service lines across Bridgeland, Fairfield, Towne Lake, and Coles Crossing, while local MUD supply pressures frequently test older PRVs and shutoff valves.",
        },
        {
          question:
            "How does PipeResque connect Cypress homeowners with a 24-hour plumber?",
          answer: `PipeResque is an independent plumbing referral service. When you call ${siteConfig.phoneDisplay} or request a callback below, we connect you directly with an independent local plumbing professional serving Cypress, TX (77410, 77429, 77433). The independent contractor handles all on-site diagnostics, quotes, scheduling, and warranties directly.`,
        },
      ]
    : [
        {
          question: `How can I request plumbing help or same-day service in ${city.name}, TX?`,
          answer: `Call PipeResque at ${siteConfig.phoneDisplay} or submit the callback request form on this page to connect with independent plumbing contractors serving ${city.name} (${zipText}). Provider availability, scheduling, and pricing are determined directly by the servicing contractor.`,
        },
        {
          question: `What plumbing problems are common in ${city.name}?`,
          answer: `Homeowners in ${city.name} and ${city.county} commonly request help for main sewer stoppages and backups, emergency pipe leaks, hydro-jetting and drain clearing, slab leak inspections, and gas or tankless water heater repairs.`,
        },
        {
          question: `Does PipeResque perform plumbing repairs in ${city.name}?`,
          answer: `No. PipeResque is a plumbing referral platform. All diagnostic evaluations, estimates, workmanship, and warranties are provided solely by independent third-party contractors.`,
        },
      ];
  const faqs = mergeCompliantFaqs(baseFaqs, pagePath);
  const breadcrumbItems = [
    { name: "Home", url: siteConfig.website },
    { name: "Service Areas", url: `${siteConfig.website}/service-areas` },
    {
      name: `${city.name}, TX`,
      url: `${siteConfig.website}/service-areas/${city.slug}`,
    },
  ];

  return (
    <>
      <Navbar />
      <LocalBusinessSchema city={city} />
      {isCypress ? (
        <PlumbingJsonLd
          pageUrl={`${siteConfig.website}/service-areas/cypress`}
          serviceName="Cypress, TX Emergency Plumbing, Sewer Stoppage & Pipe Repair Referral"
          serviceType="Emergency Plumbing & Sewer Line Repair"
          description="24/7 local referral line connecting Cypress, TX homeowners (77410, 77429, 77433) with independent plumbers for sewer stoppages, burst pipes, main water line leaks, and drain backups."
          areaServed={["Cypress", "Houston"]}
          breadcrumbs={breadcrumbItems}
          faqs={faqs}
        />
      ) : (
        <>
          <BreadcrumbSchema items={breadcrumbItems} />
          <FAQSchema faqs={faqs} pagePath={pagePath} />
        </>
      )}

      <main className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-slate-900 text-white py-20">
          <div className="container mx-auto px-4">
            <span className="inline-block rounded-full bg-red-600 px-4 py-1 text-sm font-semibold uppercase tracking-wide">
              {city.county} • ZIP {zipText}
            </span>

            <h1 className="mt-6 text-4xl font-bold md:text-6xl">
              {isCypress
                ? "24/7 Emergency Plumber in Cypress, TX — Sewer Stoppage, Pipe & Water Line Repair"
                : `Plumbing Services in ${city.name}, TX`}
            </h1>

            <p className="mt-6 max-w-3xl text-lg text-slate-300">
              {isCypress
                ? `Dealing with a sewer stoppage, backed-up downstairs tub, burst pipe, or yard water line leak in Cypress, TX (${zipText})? Across Bridgeland, Fairfield, Towne Lake, and Coles Crossing, shifting Northwest Harris County clay soil stresses buried sewer laterals and main supply pipes year-round. Close your main shutoff valve for active water leaks or pause all drains for sewage backups, then call ${siteConfig.phoneDisplay} to connect directly with an independent local Cypress plumber.`
                : `PipeResque helps homeowners across ${city.name}, Texas (${city.county}) connect with independent third-party plumbing professionals for emergency leaks, sewer line backups, drain cleaning, slab leak detection, and water heater repair. Call ${siteConfig.phoneDisplay} or request a callback below.`}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={`tel:${siteConfig.phone}`}
                data-event="phone_click_service"
                aria-label={`Call PipeResque for ${city.name} plumbing at ${siteConfig.phoneDisplay}`}
                className="rounded-xl bg-amber-500 px-7 py-3.5 font-black text-slate-950 hover:bg-amber-400 transition shadow-lg shadow-amber-500/20 active:scale-[0.98]"
              >
                Call {siteConfig.phoneDisplay}
              </a>

              <Link
                href="#request-referral"
                className="rounded-xl border border-white/40 bg-white/10 px-7 py-3.5 font-bold text-white hover:bg-white hover:text-slate-900 transition"
              >
                Request Callback
              </Link>
            </div>

            {isCypress && (
              <div className="max-w-3xl">
                <EmergencyTriageBox
                  areaLabel="Cypress, TX (77410, 77429, 77433)"
                  stepOneTitle="Step 1: Stop Water Flow or Pause All Drains"
                  stepOneDetail="For a burst pipe or water line leak, close your quarter-turn shutoff valve by the garage or street meter box. For a Cypress sewer stoppage, pause toilets, tubs, and laundry immediately—never pour chemical drain openers into standing backups."
                  stepTwoDetail="Tap below to reach our 24/7 Cypress referral line and connect directly with an independent local plumbing technician serving Bridgeland, Fairfield, Towne Lake, and Coles Crossing."
                  phoneEvent="phone_click_cypress_triage"
                />
              </div>
            )}
          </div>
        </section>

        {/* Local Infrastructure Context */}
        <section className="border-b border-slate-200 bg-slate-50 py-14">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-5xl grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">
                  {city.name} Soil, Water &amp; Drain Conditions
                </h2>
                <p className="mt-3 text-slate-600 leading-7">
                  {infraNote.soilAndWater}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">
                  {city.county} Housing &amp; Pipe Profile
                </h2>
                <p className="mt-3 text-slate-600 leading-7">
                  {infraNote.housingNote}
                </p>
              </div>
            </div>

            {isCypress && (
              <div className="mx-auto mt-8 max-w-5xl rounded-2xl border border-amber-200 bg-amber-50/80 p-6 md:p-8">
                <h2 className="text-2xl font-bold text-slate-900">
                  Sewer Stoppages &amp; Main Line Backups in Cypress, TX
                </h2>
                <p className="mt-3 text-slate-700 leading-7">
                  In Cypress ZIP codes {zipText}, a recurring main sewer stoppage often shows up as gurgling downstairs toilets, wastewater rising in ground-floor tubs when the washer drains, or sewage weeping from an exterior yard cleanout. Before pouring chemical openers down a backed-up line, pause water-using appliances and arrange a video camera inspection to determine whether root clearing, hydro-jetting, or localized pipe repair is needed.
                </p>
                <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
                  <Link
                    href="/location/cypress/sewer-line-repair"
                    className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-blue-800 hover:bg-blue-50 transition"
                  >
                    Cypress Sewer Line Repair →
                  </Link>
                  <Link
                    href="/services/sewer-line-repair"
                    className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-blue-800 hover:bg-blue-50 transition"
                  >
                    Houston &amp; Cypress Sewer Services →
                  </Link>
                  <Link
                    href="/blog/sewer-line-repair-houston-tx"
                    className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-blue-800 hover:bg-blue-50 transition"
                  >
                    Sewer Backup &amp; Clay Soil Guide →
                  </Link>
                  <Link
                    href="/services/emergency-plumbing"
                    className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-blue-800 hover:bg-blue-50 transition"
                  >
                    Houston Emergency Plumbing →
                  </Link>
                  <Link
                    href="/services/slab-leak-repair"
                    className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-blue-800 hover:bg-blue-50 transition"
                  >
                    Slab &amp; Water Line Leak Repair →
                  </Link>
                  <Link
                    href="/contact"
                    className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-blue-800 hover:bg-blue-50 transition"
                  >
                    Request Same-Day Service →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Services */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold">
                Plumbing Services Available in {city.name}
              </h2>

              <p className="mt-3 text-gray-600">
                Explore common plumbing services and connect with independent contractors
                serving {city.name} ({zipText}) and surrounding communities.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => {
                const canonicalHoustonServices = new Set([
                  "emergency-plumbing",
                  "sewer-line-repair",
                  "water-heater-repair",
                  "slab-leak-repair",
                ]);
                const targetHref =
                  city.slug === "houston" && canonicalHoustonServices.has(service.slug)
                    ? `/services/${service.slug}`
                    : hasDedicatedLocationHubs &&
                        (city.slug === "houston" || coreLocationServices.has(service.slug))
                      ? `/location/${city.slug}/${service.slug}`
                      : `/services/${service.slug}`;

                return (
                  <Link
                    key={service.slug}
                    href={targetHref}
                    className="rounded-xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <service.icon size={40} className="text-red-600" />

                    <h3 className="mt-4 text-xl font-semibold">
                      {service.shortTitle} in {city.name}
                    </h3>

                    <p className="mt-3 text-gray-600">{service.description}</p>

                    <span className="mt-5 inline-block font-semibold text-red-600">
                      Explore {service.shortTitle} →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-gray-50 py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold">
                Why Connect Through PipeResque in {city.name}?
              </h2>

              <p className="mt-4 text-gray-600">
                We make it straightforward to reach independent plumbing professionals when you need urgent help or scheduled repairs.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-white p-6 shadow">
                <h3 className="font-semibold text-lg">Phone Referral Line</h3>
                <p className="mt-3 text-gray-600">
                  Call {siteConfig.phoneDisplay} to connect with independent local service routing.
                </p>
              </div>

              <div className="rounded-xl bg-white p-6 shadow">
                <h3 className="font-semibold text-lg">Independent Providers</h3>
                <p className="mt-3 text-gray-600">
                  Work directly with independent local plumbing contractors.
                </p>
              </div>

              <div className="rounded-xl bg-white p-6 shadow">
                <h3 className="font-semibold text-lg">Upfront Discussion</h3>
                <p className="mt-3 text-gray-600">
                  Review pricing and diagnostic fees directly with the technician before work begins.
                </p>
              </div>

              <div className="rounded-xl bg-white p-6 shadow">
                <h3 className="font-semibold text-lg">Local Coverage</h3>
                <p className="mt-3 text-gray-600">
                  Connecting homeowners throughout {city.name}, {city.county}, and Greater Houston.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl">
              <h2 className="text-center text-3xl font-bold">
                Frequently Asked Questions
              </h2>

              <div className="mt-10 space-y-6">
                {faqs.map((faq) => (
                  <div key={faq.question} className="rounded-xl border p-6">
                    <h3 className="font-semibold">{faq.question}</h3>
                    <p className="mt-2 text-gray-600">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Inline Callback Form */}
        <section className="py-16 bg-slate-50 border-t border-slate-200">
          <div className="container mx-auto px-4 max-w-4xl">
            <ReferralLeadForm
              defaultService="Emergency Plumbing"
              heading={`Request Plumbing Help in ${city.name}, TX`}
              id="request-referral"
            />
          </div>
        </section>

        <NearbyCities currentCity={city.slug} />
        <CTASection />
      </main>

      <Footer />
    </>
  );
}
