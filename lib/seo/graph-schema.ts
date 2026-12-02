export interface GraphBreadcrumbItem {
  name: string;
  url: string;
}

export interface GraphFaqItem {
  question: string;
  answer: string;
}

export interface PageGraphSchemaInput {
  pageUrl: string;
  pageName: string;
  description: string;
  serviceName?: string;
  serviceType?: string;
  areaServedName?: string;
  areaServedZips?: string[];
  breadcrumbs: GraphBreadcrumbItem[];
  faqs: GraphFaqItem[];
  isArticleReport?: {
    headline: string;
    datePublished: string;
    dateModified: string;
  };
}

const SITE_ORIGIN = "https://www.piperesque.com";
const DISPATCH_PHONE = "+1-877-587-3986";

/**
 * Builds a single consolidated Schema.org `@graph` JSON-LD document combining:
 * - `Plumber` (local referral & emergency dispatch network entity)
 * - `Service` (service-specific or area-specific plumbing dispatch)
 * - `BreadcrumbList` (canonical hierarchy)
 * - `FAQPage` (rich snippet Q&A)
 * - Optional `Article` (for linkable research reports like the 2026 Houston Cost Guide)
 */
export function buildPageGraphSchema(input: PageGraphSchemaInput): Record<string, unknown> {
  const canonicalUrl = input.pageUrl.startsWith("http")
    ? input.pageUrl
    : `${SITE_ORIGIN}${input.pageUrl.startsWith("/") ? input.pageUrl : `/${input.pageUrl}`}`;

  const plumberId = `${SITE_ORIGIN}/#plumber`;
  const serviceId = `${canonicalUrl}#service`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const faqId = `${canonicalUrl}#faq`;

  const areaServedNodes: Record<string, unknown>[] = [
    {
      "@type": "City",
      name: input.areaServedName || "Houston",
      addressRegion: "TX",
      addressCountry: "US",
    },
  ];

  if (input.areaServedZips && input.areaServedZips.length > 0) {
    for (const zip of input.areaServedZips.slice(0, 12)) {
      areaServedNodes.push({
        "@type": "PostalCodeRangeSpecification",
        postalCodeBegin: zip,
        postalCodeEnd: zip,
      });
    }
  }

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Plumber",
      "@id": plumberId,
      name: "PipeResque — Houston Plumbing Dispatch Referral",
      url: SITE_ORIGIN,
      telephone: DISPATCH_PHONE,
      priceRange: "$$",
      image: `${SITE_ORIGIN}/images/emergency.webp`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Houston",
        addressRegion: "TX",
        addressCountry: "US",
      },
      areaServed: areaServedNodes,
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "00:00",
          closes: "23:59",
        },
      ],
      description:
        "24/7 Houston emergency plumbing referral & consumer connection line connecting homeowners with independent licensed local plumbers via Plumbing Work Pros (Leads Smart Inc.).",
    },
    {
      "@type": "Service",
      "@id": serviceId,
      name: input.serviceName || input.pageName,
      serviceType: input.serviceType || "Emergency Plumbing Repair & Dispatch",
      description: input.description,
      url: canonicalUrl,
      provider: {
        "@id": plumberId,
      },
      areaServed: areaServedNodes,
      availableChannel: {
        "@type": "ServiceChannel",
        servicePhone: {
          "@type": "ContactPoint",
          telephone: DISPATCH_PHONE,
          contactType: "Emergency Dispatch",
          areaServed: "US-TX",
          availableLanguage: ["English", "Spanish"],
        },
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: input.breadcrumbs.map((crumb, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: crumb.name,
        item: crumb.url.startsWith("http")
          ? crumb.url
          : `${SITE_ORIGIN}${crumb.url.startsWith("/") ? crumb.url : `/${crumb.url}`}`,
      })),
    },
  ];

  if (input.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": faqId,
      mainEntity: input.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  if (input.isArticleReport) {
    graph.push({
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      headline: input.isArticleReport.headline,
      description: input.description,
      datePublished: input.isArticleReport.datePublished,
      dateModified: input.isArticleReport.dateModified,
      author: {
        "@type": "Organization",
        name: "PipeResque Editorial Research",
        url: SITE_ORIGIN,
      },
      publisher: {
        "@id": plumberId,
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function serializeJsonLdSafe(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
