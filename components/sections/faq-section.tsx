import { Phone } from "lucide-react";
import JsonLd from "@/components/seo/json-ld";
import FAQAccordion from "@/components/sections/faq-accordion";
import { faqPageSchema, type FAQItem } from "@/lib/seo/schema";
import { mergeCompliantFaqs } from "@/lib/seo/gsc-faqs";
import { siteConfig } from "@/lib/config/site";

export type { FAQItem };

export interface FAQSectionProps {
  /** Base list of FAQ items to display and encode in FAQPage JSON-LD. */
  faqs?: FAQItem[];
  /** Alias for `faqs` so callers can pass either `faqs` or `items`. */
  items?: FAQItem[];
  /** Optional site path (e.g. "/services/sewer-line-repair") to automatically merge GSC-aligned FAQs. */
  pagePath?: string;
  /** Section heading. Defaults to "Frequently Asked Questions". */
  title?: string;
  /** Concise subtitle displayed beneath the section heading. */
  subtitle?: string;
  /** Optional quiet text kicker above the heading (rendered unboxed, never as a pill). */
  eyebrow?: string;
  /** HTML id attribute for anchor linking. Defaults to "faq". */
  id?: string;
  /** When true (default), emits a synchronized Schema.org FAQPage JSON-LD script. */
  includeSchema?: boolean;
  /** Optional canonical page URL attached to the FAQPage JSON-LD object. */
  schemaUrl?: string;
  /** Index of the FAQ item expanded by default (pass null to start all collapsed). Defaults to 0. */
  defaultOpenIndex?: number | null;
  /** Allows multiple accordion items to stay open simultaneously. Defaults to true. */
  allowMultiple?: boolean;
  /** Displays the "Expand all / Collapse all" control when 3+ items exist. */
  showControls?: boolean;
  /** Shows a concise direct phone CTA row below the accordion. Defaults to true. */
  showCallout?: boolean;
  /** Tracking event attribute attached to the call CTA. */
  phoneEvent?: string;
  /** Background surface style matching PipeResque service pages. Defaults to "muted". */
  background?: "muted" | "white";
  /** Optional additional wrapper classes. */
  className?: string;
}

export function resolveFaqSectionItems(
  faqs: FAQItem[],
  pagePath?: string
): FAQItem[] {
  return mergeCompliantFaqs(faqs, pagePath);
}

export function FAQSection({
  faqs,
  items,
  pagePath,
  title = "Frequently Asked Questions",
  subtitle,
  eyebrow,
  id = "faq",
  includeSchema = true,
  schemaUrl,
  defaultOpenIndex = 0,
  allowMultiple = true,
  showControls,
  showCallout = true,
  phoneEvent = "phone_click_faq",
  background = "muted",
  className = "",
}: FAQSectionProps) {
  const resolvedFaqs = resolveFaqSectionItems(faqs ?? items ?? [], pagePath);

  if (resolvedFaqs.length === 0) {
    return null;
  }

  const resolvedSchemaUrl =
    schemaUrl ??
    (pagePath
      ? `${siteConfig.website.replace(/\/+$/, "")}${pagePath.startsWith("/") ? pagePath : `/${pagePath}`}`
      : undefined);

  const schema = faqPageSchema(resolvedFaqs, {
    url: resolvedSchemaUrl,
    name: title,
  });

  const surfaceClass =
    background === "white"
      ? "bg-white border-t border-slate-200"
      : "bg-slate-50 border-t border-slate-200";

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`py-20 md:py-24 ${surfaceClass} ${className}`.trim()}
    >
      {includeSchema && schema.mainEntity.length > 0 && (
        <JsonLd schema={schema} />
      )}

      <div className="container-custom">
        <div className="mx-auto max-w-4xl">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="mb-2 text-sm font-semibold text-blue-700">
                {eyebrow}
              </p>
            )}

            <h2
              id={`${id}-heading`}
              className="text-3xl font-black tracking-tight text-slate-950 text-balance sm:text-4xl"
            >
              {title}
            </h2>

            {subtitle && (
              <p className="mt-3 text-base leading-7 text-slate-600 sm:text-lg">
                {subtitle}
              </p>
            )}
          </div>

          <div className="mt-8">
            <FAQAccordion
              items={resolvedFaqs}
              defaultOpenIndex={defaultOpenIndex}
              allowMultiple={allowMultiple}
              showControls={showControls}
            />
          </div>

          {showCallout && (
            <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <p className="text-sm font-semibold text-slate-900">
                  Have an urgent plumbing question not listed above?
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Speak directly with our 24/7 referral line to connect with
                  licensed local technicians serving Houston &amp; surrounding
                  areas.
                </p>
              </div>

              <a
                href={`tel:${siteConfig.phone}`}
                data-event={phoneEvent}
                aria-label={`Call ${siteConfig.company} at ${siteConfig.phoneDisplay}`}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Phone size={16} aria-hidden="true" />
                Call {siteConfig.phoneDisplay}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default FAQSection;
