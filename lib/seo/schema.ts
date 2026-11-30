import { enforceAffiliateCompliance } from "@/lib/growth/closed-loop-store";

export const SCHEMA_CONTEXT = "https://schema.org";

export interface FAQItem {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

function cleanSchemaText(raw: string): string {
  const plain = raw.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");
  return enforceAffiliateCompliance(plain);
}

export interface FAQPageSchemaOptions {
  url?: string;
  name?: string;
}

export function faqPageSchema(
  faqs: FAQItem[],
  options?: FAQPageSchemaOptions
) {
  const mainEntity = faqs
    .map((faq) => ({
      question: cleanSchemaText(faq.question),
      answer: cleanSchemaText(faq.answer),
    }))
    .filter((faq) => faq.question.length > 0 && faq.answer.length > 0)
    .map((faq) => ({
      "@type": "Question" as const,
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer" as const,
        text: faq.answer,
      },
    }));

  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "FAQPage" as const,
    ...(options?.url ? { "@id": `${options.url}#faq`, url: options.url } : {}),
    ...(options?.name ? { name: cleanSchemaText(options.name) } : {}),
    mainEntity,
  };
}

export function breadcrumbListSchema(items: BreadcrumbItem[]) {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
