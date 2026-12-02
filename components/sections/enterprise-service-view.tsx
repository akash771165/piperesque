import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, ShieldAlert } from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CallButton from "@/components/CallButton";
import QuickDispatchCard from "@/components/QuickDispatchCard";
import {
  getRelatedEnterpriseServices,
  type EnterpriseService,
} from "@/data/services";
import { HOUSTON_AREAS } from "@/data/areas";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";

export default function EnterpriseServiceView({
  service,
}: {
  service: EnterpriseService;
}) {
  const relatedServices = getRelatedEnterpriseServices(service);
  const canonicalUrl = `https://www.piperesque.com/services/${service.slug}`;

  const graphSchema = buildPageGraphSchema({
    pageUrl: canonicalUrl,
    pageName: service.heroHeadline,
    description: service.metaDescription,
    serviceName: service.name,
    serviceType: service.name,
    areaServedName: "Greater Houston",
    breadcrumbs: [
      { name: "Home", url: "https://www.piperesque.com/" },
      { name: "Services", url: "https://www.piperesque.com/services" },
      { name: service.shortName, url: canonicalUrl },
    ],
    faqs: service.faqs,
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
              <Link href="/services" className="hover:text-white">
                Services
              </Link>
              <span className="mx-2">/</span>
              <span className="text-slate-200">{service.shortName}</span>
            </nav>

            <div className="mt-6 grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="text-xs font-semibold text-amber-400">
                    Houston CST Live Dispatch · {service.heroBadge} · {service.dispatchWindow}
                  </p>

                  <h1 className="mt-3 max-w-2xl text-balance text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                    {service.heroHeadline}
                  </h1>

                  <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                    {service.heroSubheadline}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <CallButton
                      label="Call 877-587-3986 Now"
                      placement={`service_hero_${service.slug}`}
                      eventType="hero_call_click"
                      serviceSlug={service.slug}
                    />
                    <Link
                      href="/houston-plumbing-cost-guide"
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-200 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-amber-400"
                    >
                      2026 Houston Cost Guide
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-800 pt-5 text-xs leading-relaxed text-slate-400">
                  <strong className="font-semibold text-slate-200">
                    Pre-Call Qualification Notice:
                  </strong>{" "}
                  24/7 Paid Emergency Repair &amp; Installation Dispatch via Plumbing Work Pros
                  (Leads Smart Inc.). Independent licensed Houston plumbers verify scope and
                  written pricing on site prior to starting paid work.
                </div>
              </div>

              <div className="lg:col-span-5">
                <QuickDispatchCard
                  defaultServiceSlug={service.slug}
                  areaDisplayName="Greater Houston, TX"
                  heading={`Dispatch for ${service.shortName}`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* HOUSTON TECHNICAL CONTEXT & WARNING SIGNS */}
        <section className="py-16">
          <div className="container-custom grid gap-10 lg:grid-cols-12">
            <article className="space-y-4 lg:col-span-7">
              <p className="text-xs font-semibold text-blue-700">
                Greater Houston Diagnostic Overview
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {service.name} Across Houston &amp; Surrounding Suburbs
              </h2>
              {service.houstonContext.map((paragraph) => (
                <p key={paragraph.slice(0, 32)} className="text-sm leading-7 text-slate-600 sm:text-base">
                  {paragraph}
                </p>
              ))}

              <div className="pt-4">
                <h3 className="text-base font-bold text-slate-950">
                  Licensed On-Site Repair Process
                </h3>
                <ol className="mt-3 space-y-2.5 text-sm text-slate-700">
                  {service.repairProcess.map((step, index) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold text-blue-700">
                        0{index + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </article>

            <aside className="rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
              <h3 className="text-base font-bold text-slate-950">
                Urgent Warning Signs Requiring Dispatch
              </h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                {service.warningSigns.map((sign) => (
                  <li key={sign} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                      aria-hidden="true"
                    />
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        {/* TRANSPARENT HOUSTON BALLPARK PRICING & SEVERITY TABLE */}
        <section className="border-y border-slate-200 bg-slate-50 py-16">
          <div className="container-custom">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-blue-700">
                  Transparent 2026 Houston Pricing Reference
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  {service.shortName} Ballpark Pricing &amp; Severity Table
                </h2>
              </div>
              <CallButton
                label="Call 877-587-3986"
                placement={`service_pricing_${service.slug}`}
                eventType="pricing_table_call"
                serviceSlug={service.slug}
                variant="dark"
              />
            </div>

            <div className="mt-7 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-5 py-3.5">Repair / Installation Scenario</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5 text-right">Houston Ballpark</th>
                    <th className="px-5 py-3.5 text-right">Typical Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {service.pricingTable.map((row) => (
                    <tr key={row.scenario} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-medium text-slate-900">{row.scenario}</td>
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
                        {row.houstonBallpark}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-xs tabular-nums text-slate-600">
                        {row.typicalDuration}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Ballpark ranges are Greater Houston market references for paid plumbing work.
              Your independent licensed plumber confirms exact written pricing on site prior to
              work.
            </p>
          </div>
        </section>

        {/* WHAT TO DO BEFORE THE PLUMBER ARRIVES */}
        <section className="py-16">
          <div className="container-custom">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-red-700">
                Emergency Safety Checklist
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                What To Do Before The Plumber Arrives
              </h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {service.safetyChecklist.map((step, index) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <p className="font-mono text-xs text-slate-400">Action 0{index + 1}</p>
                  <h3 className="mt-1 text-base font-bold text-slate-950">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{step.action}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 16 GREATER HOUSTON AREAS & RELATED SERVICES */}
        <section className="border-y border-slate-200 bg-slate-50 py-16">
          <div className="container-custom grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                16 Greater Houston Areas Served for {service.shortName}
              </h2>
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {HOUSTON_AREAS.map((area) => (
                  <Link
                    key={area.slug}
                    href={`/areas/${area.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:text-blue-700"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                    <span className="truncate">{area.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              <h2 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                Related Emergency Services
              </h2>
              <div className="mt-5 space-y-2.5">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/services/${rel.slug}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-blue-300 hover:text-blue-700"
                  >
                    <span>{rel.name}</span>
                    <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="py-16">
          <div className="container-custom max-w-3xl">
            <p className="text-xs font-semibold text-blue-700">Service FAQs</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {service.shortName} Questions in Houston, TX
            </h2>

            <div className="mt-7 space-y-3">
              {service.faqs.map((faq) => (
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
                  Ready to Dispatch a Licensed Houston Plumber?
                </p>
              </div>
              <CallButton
                label="Call 877-587-3986"
                placement={`service_bottom_${service.slug}`}
                serviceSlug={service.slug}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
