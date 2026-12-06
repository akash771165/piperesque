export interface PlumbingFaqItem {
  question: string;
  answer: string;
}

export interface PlumbingBreadcrumbItem {
  name: string;
  url: string;
}

export interface PlumbingJsonLdProps {
  pageUrl: string;
  serviceName: string;
  serviceType: string;
  description: string;
  areaServed: string | string[];
  breadcrumbs: PlumbingBreadcrumbItem[];
  faqs: PlumbingFaqItem[];
}

function safeJsonLdStringify(payload: unknown): string {
  return JSON.stringify(payload).replace(/</g, "\\u003c");
}

/**
 * Outputs valid Service, FAQPage, and BreadcrumbList JSON-LD scripts
 * so Google Rich Results validate cleanly on every priority plumbing page.
 */
export default function PlumbingJsonLd({
  pageUrl,
  serviceName,
  serviceType,
  description,
  areaServed,
  breadcrumbs,
  faqs,
}: PlumbingJsonLdProps) {
  const areaList = Array.isArray(areaServed) ? areaServed : [areaServed];

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: serviceName,
    serviceType,
    description,
    url: pageUrl,
    areaServed: areaList.map((area) => ({
      "@type": "City",
      name: area,
      addressRegion: "TX",
      addressCountry: "US",
    })),
    broker: {
      "@type": "Organization",
      name: "PipeResque",
      url: "https://www.piperesque.com",
      telephone: "+1-877-587-3986",
    },
    provider: {
      "@type": "Organization",
      name: "Independent Local Plumbing Professionals (via PipeResque)",
      telephone: "+1-877-587-3986",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };

  const cleanFaqs = faqs.filter(
    (item) => item.question.trim().length > 0 && item.answer.trim().length > 0
  );

  const faqSchema =
    cleanFaqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${pageUrl}#faq`,
          mainEntity: cleanFaqs.map((faq) => ({
            "@type": "Question",
            name: faq.question.trim(),
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer.trim(),
            },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(faqSchema) }}
        />
      )}
    </>
  );
}
