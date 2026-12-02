import Link from "next/link";
import CallButton from "@/components/CallButton";
import { ENTERPRISE_SERVICES } from "@/data/services";
import { HOUSTON_AREAS } from "@/data/areas";

export default function Footer() {
  const featuredAreas = HOUSTON_AREAS.slice(0, 8);

  return (
    <footer className="border-t border-slate-800 bg-slate-950 pb-20 text-slate-300 md:pb-0">
      <div className="container-custom py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Direct Dispatch */}
          <div>
            <Link
              href="/"
              className="text-xl font-extrabold tracking-tight text-white"
            >
              PipeResque
            </Link>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              24/7 paid emergency plumbing repair &amp; installation referral dispatch
              connecting Greater Houston homeowners with independent licensed local
              plumbing contractors.
            </p>
            <div className="mt-5">
              <CallButton
                label="Call 877-587-3986"
                placement="footer_cta"
                variant="primary"
              />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Houston, TX · CST 24/7 Emergency Dispatch Line
            </p>
          </div>

          {/* 8 High-Ticket Services */}
          <nav aria-label="Emergency Plumbing Services">
            <h2 className="text-sm font-bold text-white">Emergency Services</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {ENTERPRISE_SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {service.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Top Houston Areas */}
          <nav aria-label="Greater Houston Service Areas">
            <h2 className="text-sm font-bold text-white">Greater Houston Areas</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {featuredAreas.map((area) => (
                <li key={area.slug}>
                  <Link
                    href={`/areas/${area.slug}`}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {area.name}, TX
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/areas"
                  className="font-semibold text-amber-400 transition-colors hover:text-amber-300"
                >
                  View All 16 Houston Areas →
                </Link>
              </li>
            </ul>
          </nav>

          {/* Research & Company Resources */}
          <nav aria-label="Resources & Legal">
            <h2 className="text-sm font-bold text-white">Resources &amp; Legal</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/houston-plumbing-cost-guide"
                  className="font-medium text-amber-400 transition-colors hover:text-amber-300"
                >
                  2026 Houston Plumbing Cost Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  All Plumbing Services
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Houston Plumbing Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  About PipeResque
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Contact Dispatch
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Transparent Consumer Connection & Affiliate Dispatch Disclosure */}
        <div className="mt-12 rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-xs leading-6 text-slate-400">
          <p>
            <strong className="font-semibold text-slate-200">
              Consumer Connection &amp; Affiliate Dispatch Disclosure:
            </strong>{" "}
            PipeResque (https://www.piperesque.com/) is an independent consumer
            connection and lead-referral service operated to connect homeowners in
            Greater Houston with independent third-party plumbing contractors through
            Plumbing Work Pros (Leads Smart Inc.) when calling 877-587-3986 or
            submitting a dispatch request. PipeResque is not a licensed plumbing
            contractor, does not employ field technicians, and does not directly perform
            repairs. All calls and form requests are for{" "}
            <strong className="text-slate-200">
              paid emergency plumbing repair and installation services
            </strong>
            . Ballpark cost ranges published on this site are informational Houston
            market estimates; actual diagnostics, written quotes, arrival windows,
            permits, and workmanship warranties are set solely by the independent
            licensed contractor accepting your job.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} PipeResque · Houston, Texas. All rights reserved.</p>
          <p className="font-mono tabular-nums text-slate-400">
            24/7 Dispatch Line: 877-587-3986
          </p>
        </div>
      </div>
    </footer>
  );
}
