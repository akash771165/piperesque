import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin, ShieldAlert } from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CallButton from "@/components/CallButton";
import QuickDispatchCard from "@/components/QuickDispatchCard";
import {
  getAdjacentAreas,
  getHoustonAreaBySlug,
  HOUSTON_AREAS,
} from "@/data/areas";
import { ENTERPRISE_SERVICES } from "@/data/services";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";

export const dynamicParams = false;

type AreaPageProps = {
  params: Promise<{ areaSlug: string }>;
};

export async function generateStaticParams() {
  return HOUSTON_AREAS.map((area) => ({
    areaSlug: area.slug,
  }));
}

export async function generateMetadata({
  params,
}: AreaPageProps): Promise<Metadata> {
  const { areaSlug } = await params;
  const area = getHoustonAreaBySlug(areaSlug);

  if (!area) {
    notFound();
  }

  const canonical = `https://www.piperesque.com/areas/${area.slug}`;

  return {
    title: { absolute: `${area.seoTitle} | PipeResque` },
    description: area.metaDescription,
    alternates: { canonical },
    openGraph: {
      title: `${area.seoTitle} | PipeResque`,
      description: area.metaDescription,
      url: canonical,
      siteName: "PipeResque",
      type: "website",
      images: [
        {
          url: "/images/emergency.webp",
          width: 1200,
          height: 630,
          alt: `24/7 Emergency Plumber in ${area.name}, TX`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${area.seoTitle} | PipeResque`,
      description: area.metaDescription,
      images: ["/images/emergency.webp"],
    },
  };
}

export default async function AreaDetailPage({ params }: AreaPageProps) {
  const { areaSlug } = await params;
  const area = getHoustonAreaBySlug(areaSlug);

  if (!area) {
    notFound();
  }

  const adjacentAreas = getAdjacentAreas(area);
  const canonicalUrl = `https://www.piperesque.com/areas/${area.slug}`;

  const graphSchema = buildPageGraphSchema({
    pageUrl: canonicalUrl,
    pageName: area.heroHeadline,
    description: area.metaDescription,
    serviceName: `24/7 Emergency Plumbing Dispatch in ${area.name}, TX`,
    serviceType: "Emergency Plumbing Repair & Installation",
    areaServedName: area.name,
    areaServedZips: area.zipCodes,
    breadcrumbs: [
      { name: "Home", url: "https://www.piperesque.com/" },
      { name: "Areas", url: "https://www.piperesque.com/areas" },
      { name: area.name, url: canonicalUrl },
    ],
    faqs: area.faqs,
  });

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLdSafe(graphSchema) }}
      />

      <Navbar />

      <main>
        {/* ABOVE-THE-FOLD EMERGENCY DISPATCH HERO */}
        <section className="border-b border-slate-800 bg-slate-950 text-white">
          <div className="container-custom py-12 md:py-16">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link href="/areas" className="hover:text-white">
                Areas
              </Link>
              <span className="mx-2">/</span>
              <span className="text-slate-200">{area.name}</span>
            </nav>

            <div className="mt-6 grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="text-xs font-semibold text-amber-400">
                    Houston CST Live Dispatch · {area.county} · {area.responseWindow}
                  </p>

                  <h1 className="mt-3 max-w-2xl text-balance text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                    {area.heroHeadline}
                  </h1>

                  <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                    {area.heroSummary}
                  </p>

                  <p className="mt-4 font-mono text-xs leading-6 tabular-nums text-slate-400">
                    ZIP Codes Served ({area.zipCodes.length}): {area.zipCodes.join(" · ")}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <CallButton
                      label="Call 877-587-3986 Now"
                      placement={`area_hero_${area.slug}`}
                      eventType="hero_call_click"
                      areaSlug={area.slug}
                    />
                    <Link
                      href="/houston-plumbing-cost-guide"
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-200 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-amber-400"
                    >
                      2026 Houston Cost Report
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-800 pt-5 text-xs leading-relaxed text-slate-400">
                  <strong className="font-semibold text-slate-200">
                    24/7 Paid Emergency Repair &amp; Installation Dispatch:
                  </strong>{" "}
                  {area.dispatchOverview}
                </div>
              </div>

              <div className="lg:col-span-5">
                <QuickDispatchCard
                  defaultAreaSlug={area.slug}
                  areaDisplayName={`${area.name}, TX`}
                  heading={`Dispatch a ${area.shortName} Plumber`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* HYPER-LOCAL PLUMBING INFRASTRUCTURE & RISK PROFILE */}
        <section className="py-16">
          <div className="container-custom">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-blue-700">
                Local Infrastructure &amp; Soil Engineering Profile
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Why Plumbing Systems Fail in {area.name}, TX
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <article className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-bold text-slate-950">
                  01. Local Soil &amp; Foundation Movement
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                  {area.soilAndWaterProfile.soilRisk}
                </p>
              </article>

              <article className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-bold text-slate-950">
                  02. Housing Era &amp; Pipe Materials
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                  {area.soilAndWaterProfile.housingEraAndPipes}
                </p>
              </article>

              <article className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-bold text-slate-950">
                  03. Gulf Coast Water Hardness &amp; Corrosion
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                  {area.soilAndWaterProfile.waterQualityImpact}
                </p>
              </article>

              <article className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-bold text-slate-950">
                  04. Winter Freeze &amp; Attic Vulnerability
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                  {area.soilAndWaterProfile.freezeVulnerability}
                </p>
              </article>
            </div>

            <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="text-sm font-bold text-slate-950">
                Top Dispatched Plumbing Calls in {area.name} ({area.zipCodes.join(", ")})
              </h3>
              <ul className="mt-3 grid gap-2.5 text-sm text-slate-700 md:grid-cols-2">
                {area.localRiskFactors.map((factor) => (
                  <li key={factor} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-700"
                      aria-hidden="true"
                    />
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* TRANSPARENT BALLPARK PRICING & SEVERITY TABLE */}
        <section className="border-y border-slate-200 bg-slate-50 py-16">
          <div className="container-custom">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-blue-700">
                  Transparent {area.shortName} Cost Benchmarks
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  {area.name} Ballpark Pricing &amp; Severity Table
                </h2>
              </div>
              <CallButton
                label="Call 877-587-3986"
                placement={`area_pricing_${area.slug}`}
                eventType="pricing_table_call"
                areaSlug={area.slug}
                variant="dark"
              />
            </div>

            <div className="mt-7 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-5 py-3.5">Emergency / Repair Scope</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5 text-right">{area.shortName} Ballpark</th>
                    <th className="px-5 py-3.5 text-right">Typical Response</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {area.pricingTable.map((row) => (
                    <tr key={row.issue} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-medium text-slate-900">{row.issue}</td>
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
                        {row.ballparkRange}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-xs tabular-nums text-slate-600">
                        {row.typicalResponse}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Informational 2026 {area.name} market ranges for paid repairs. Final written
              pricing is confirmed on site by your independent licensed plumbing contractor
              before work begins.
            </p>
          </div>
        </section>

        {/* WHAT TO DO BEFORE THE PLUMBER ARRIVES */}
        <section className="py-16">
          <div className="container-custom">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-red-700">
                Immediate Property Protection
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                What To Do Before Your {area.shortName} Plumber Arrives
              </h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {area.safetyChecklist.map((item, idx) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <p className="font-mono text-xs text-slate-400">Step 0{idx + 1}</p>
                  <h3 className="mt-1 text-base font-bold text-slate-950">{item.step}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8 SERVICES AVAILABLE + ADJACENT HUB-AND-SPOKE LINKS */}
        <section className="border-y border-slate-200 bg-slate-50 py-16">
          <div className="container-custom grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                Services Dispatched in {area.name}, TX
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {ENTERPRISE_SERVICES.map((service) => (
                  <Link
                    key={service.slug}
                    href={`/services/${service.slug}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-blue-300 hover:text-blue-700"
                  >
                    <span>{service.shortName}</span>
                    <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <h2 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                Nearby Greater Houston Areas
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Hub-and-spoke coverage across neighboring corridors:
              </p>
              <div className="mt-5 space-y-2.5">
                {adjacentAreas.map((neighbor) => (
                  <Link
                    key={neighbor.slug}
                    href={`/areas/${neighbor.slug}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-blue-300"
                  >
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-bold text-slate-950">
                        <MapPin className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                        {neighbor.name}, TX
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {neighbor.zipCodes.slice(0, 4).join(", ")}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* NEIGHBORHOOD-SPECIFIC FAQS */}
        <section className="py-16">
          <div className="container-custom max-w-3xl">
            <p className="text-xs font-semibold text-blue-700">
              {area.name} Homeowner FAQs
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Frequently Asked Plumbing Questions in {area.name}
            </h2>

            <div className="mt-7 space-y-3">
              {area.faqs.map((faq) => (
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

            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-950 p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  24/7 Paid Emergency Repair &amp; Installation Dispatch
                </p>
                <p className="mt-1 text-lg font-bold">
                  Need a Licensed Plumber in {area.name} Right Now?
                </p>
              </div>
              <CallButton
                label="Call 877-587-3986"
                placement={`area_bottom_${area.slug}`}
                areaSlug={area.slug}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
