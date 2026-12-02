import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CallButton from "@/components/CallButton";
import { HOUSTON_AREAS } from "@/data/areas";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";

export const metadata: Metadata = {
  title: "16 Greater Houston Plumbing Service Areas | 24/7 Dispatch",
  description:
    "Explore hyper-local 24/7 emergency plumbing dispatch coverage across 16 Greater Houston neighborhoods and suburbs including Katy, Sugar Land, Cypress, Pearland & The Heights.",
  alternates: { canonical: "https://www.piperesque.com/areas" },
  openGraph: {
    title: "16 Greater Houston Plumbing Service Areas | PipeResque",
    description:
      "Exact ZIP code coverage, local soil & pipe risk profiles, and 24/7 emergency plumber dispatch across Greater Houston, TX.",
    url: "https://www.piperesque.com/areas",
    siteName: "PipeResque",
    type: "website",
  },
};

export default function AreasHubPage() {
  const graphSchema = buildPageGraphSchema({
    pageUrl: "https://www.piperesque.com/areas",
    pageName: "Greater Houston Plumbing Service Areas",
    description:
      "24/7 emergency plumbing dispatch coverage across 16 Greater Houston communities with ZIP code and local plumbing infrastructure data.",
    serviceName: "Greater Houston Area Emergency Plumbing Dispatch",
    breadcrumbs: [
      { name: "Home", url: "https://www.piperesque.com/" },
      { name: "Service Areas", url: "https://www.piperesque.com/areas" },
    ],
    faqs: [],
  });

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLdSafe(graphSchema) }}
      />

      <Navbar />

      <main>
        <section className="border-b border-slate-800 bg-slate-950 py-14 text-white md:py-20">
          <div className="container-custom">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-slate-200">Areas</span>
            </nav>

            <h1 className="mt-4 max-w-3xl text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
              16 Greater Houston Plumbing Dispatch Areas
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Select your Houston neighborhood or suburb to view exact ZIP codes served, local
              Beaumont clay soil and cast-iron pipe risk profiles, ballpark pricing, and 24/7
              paid emergency dispatch availability.
            </p>
            <div className="mt-7">
              <CallButton
                label="Call 877-587-3986 Now"
                placement="areas_hub_hero"
                eventType="hero_call_click"
              />
            </div>
          </div>
        </section>

        <section className="py-14 md:py-16">
          <div className="container-custom">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOUSTON_AREAS.map((area) => (
                <article
                  key={area.slug}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {area.county} · {area.regionLabel}
                    </p>
                    <h2 className="mt-2 flex items-center gap-1.5 text-lg font-bold text-slate-950">
                      <MapPin className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <Link href={`/areas/${area.slug}`} className="hover:text-blue-700">
                        {area.name}, TX
                      </Link>
                    </h2>
                    <p className="mt-2 font-mono text-xs tabular-nums text-slate-500">
                      ZIPs: {area.zipCodes.join(", ")}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {area.soilAndWaterProfile.soilRisk.slice(0, 130)}…
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link
                      href={`/areas/${area.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
                    >
                      View {area.shortName} Dispatch Guide
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
