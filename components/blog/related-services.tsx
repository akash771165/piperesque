import Link from "next/link";
import { ArrowRight, FileBarChart2, MapPin } from "lucide-react";
import { services } from "@/lib/data/services";

type Props = {
  currentSlug?: string;
};

interface ContextualLinkTarget {
  href: string;
  title: string;
  description: string;
  badge: string;
}

function getTopicClusterServiceSlugs(slug: string): string[] {
  const s = slug.toLowerCase();

  if (
    s.includes("water-heater") ||
    s.includes("pilot-light") ||
    s.includes("tankless") ||
    s.includes("pressure-reducing") ||
    s.includes("expansion-tank")
  ) {
    return [
      "water-heater-repair",
      "expansion-tank-repair",
      "tankless-water-heater",
      "emergency-plumbing",
    ];
  }

  if (
    s.includes("sewer") ||
    s.includes("hydro-jetting") ||
    s.includes("drain") ||
    s.includes("vent-pipe") ||
    s.includes("chemical-drain")
  ) {
    return [
      "sewer-line-repair",
      "sewer-drain-cleaning",
      "emergency-drain-cleaning",
      "emergency-plumbing",
    ];
  }

  if (
    s.includes("leak") ||
    s.includes("slab") ||
    s.includes("hydrostatic") ||
    s.includes("ceiling") ||
    s.includes("gas-line")
  ) {
    return [
      "leak-detection",
      "slab-leak-detection",
      "gas-line-repair",
      "burst-pipe-repair",
    ];
  }

  if (
    s.includes("burst-pipe") ||
    s.includes("frozen-pipes") ||
    s.includes("polybutylene") ||
    s.includes("pex-vs-copper") ||
    s.includes("lead-pipe") ||
    s.includes("shut-off")
  ) {
    return [
      "burst-pipe-repair",
      "leak-detection",
      "emergency-plumbing",
      "water-heater-repair",
    ];
  }

  if (
    s.includes("commercial") ||
    s.includes("apartment") ||
    s.includes("backflow")
  ) {
    return [
      "commercial-plumbing",
      "sewer-line-repair",
      "leak-detection",
      "emergency-plumbing",
    ];
  }

  return [
    "emergency-plumbing",
    "sewer-line-repair",
    "water-heater-repair",
    "leak-detection",
  ];
}

function getLocalHubLinks(slug: string): ContextualLinkTarget[] {
  const s = slug.toLowerCase();
  const links: ContextualLinkTarget[] = [
    {
      href: "/houston-plumbing-cost-guide",
      title: "2026 Houston Plumbing Repair Cost & Prevention Guide",
      description:
        "Compare transparent Houston ballpark repair ranges, shutoff checklists, and Beaumont clay risk factors before booking.",
      badge: "2026 Cost Report",
    },
  ];

  if (s.includes("katy")) {
    links.push({
      href: "/areas/katy",
      title: "24/7 Emergency Plumber in Katy, TX (77449–77494)",
      description:
        "Local Katy dispatch covering Cinco Ranch, Old Katy, hard-water sediment flushes, and attic pipe bursts.",
      badge: "Katy Local Hub",
    });
  } else if (s.includes("cypress") || s.includes("sewer") || s.includes("drain")) {
    links.push({
      href: "/service-areas/cypress",
      title: "24/7 Plumber in Cypress, TX (77429 & 77433)",
      description:
        "Same-day Cypress sewer stoppage clearing, main water line repair, and emergency dispatch across Bridgeland & Towne Lake.",
      badge: "Cypress Local Hub",
    });
  } else {
    links.push({
      href: "/areas/houston-metro",
      title: "24/7 Emergency Plumber in Greater Houston Metro",
      description:
        "Fast local dispatch across Harris, Fort Bend, and Montgomery County ZIP codes for urgent pipe, slab, and sewer failures.",
      badge: "Houston Metro Hub",
    });
  }

  return links;
}

export default function RelatedServices({ currentSlug = "" }: Props) {
  const prioritySlugs = getTopicClusterServiceSlugs(currentSlug);
  const serviceMap = new Map(services.map((svc) => [svc.slug, svc]));

  const related = prioritySlugs
    .map((slug) => serviceMap.get(slug))
    .filter((svc): svc is (typeof services)[number] => Boolean(svc && svc.slug !== currentSlug));

  // Fallback fill if fewer than 4 matched
  for (const svc of services) {
    if (related.length >= 4) break;
    if (svc.slug !== currentSlug && !related.some((item) => item.slug === svc.slug)) {
      related.push(svc);
    }
  }

  const localHubs = getLocalHubLinks(currentSlug);

  return (
    <section className="mt-20 border-t border-slate-200 pt-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Houston Repair Hubs
          </p>
          <h2 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl">
            Related Houston Plumbing Services
          </h2>
        </div>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900"
        >
          View all services
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {related.slice(0, 4).map((service) => (
          <Link
            key={service.slug}
            href={`/services/${service.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-600 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700">
                {service.shortTitle} in Houston, TX
              </h3>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-700"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2.5 text-sm leading-6 text-slate-600">
              {service.metaDescription}
            </p>
          </Link>
        ))}
      </div>

      {/* Contextual Cost Guide & Local Area Spoke Links */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {localHubs.map((hub) => (
          <Link
            key={hub.href}
            href={hub.href}
            className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-blue-500 hover:bg-blue-50/40"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              {hub.href.includes("cost-guide") ? (
                <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <MapPin className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                {hub.badge}
              </span>
              <h3 className="mt-0.5 text-base font-bold text-slate-900 group-hover:text-blue-700">
                {hub.title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {hub.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}