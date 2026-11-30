import JsonLd from "@/components/seo/json-ld";
import { faqPageSchema, type FAQItem } from "@/lib/seo/schema";
import { mergeCompliantFaqs } from "@/lib/seo/gsc-faqs";

export type { FAQItem };

interface FAQSchemaProps {
  faqs?: FAQItem[];
  pagePath?: string;
}

export default function FAQSchema({ faqs = [], pagePath }: FAQSchemaProps) {
  const combinedFaqs = mergeCompliantFaqs(faqs, pagePath);
  if (combinedFaqs.length === 0) return null;
  return <JsonLd schema={faqPageSchema(combinedFaqs)} />;
}
