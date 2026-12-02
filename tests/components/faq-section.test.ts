import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import FAQSection, {
  resolveFaqSectionItems,
} from "@/components/sections/faq-section";
import { faqPageSchema } from "@/lib/seo/schema";

describe("Reusable FAQSection & JSON-LD schema generation", () => {
  it("generates synchronized, affiliate-compliant FAQPage JSON-LD matching rendered questions", () => {
    const html = renderToStaticMarkup(
      FAQSection({
        faqs: [
          {
            question: "How fast is 24/7 emergency plumbing dispatch in Houston?",
            answer:
              "Call (877) 587-3986 for fast local response and same-day service from licensed local technicians. See [our guide](/services/emergency-plumbing).",
          },
          {
            question: "Do you offer free estimates or $99 drain cleaning?",
            answer:
              "Independent local plumbers confirm scope on-site with transparent pricing rather than guaranteed $99 quotes or free estimates.",
          },
        ],
        pagePath: "/services/sewer-line-repair",
        title: "Sewer Line Repair FAQs",
        schemaUrl: "https://www.piperesque.com/services/sewer-line-repair",
      })
    );

    // Must emit exactly one FAQPage JSON-LD script block
    const scriptMatches = [
      ...html.matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
      ),
    ];
    expect(scriptMatches).toHaveLength(1);

    const parsed = JSON.parse(scriptMatches[0][1]);
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed["@id"]).toBe(
      "https://www.piperesque.com/services/sewer-line-repair#faq"
    );
    expect(parsed.url).toBe(
      "https://www.piperesque.com/services/sewer-line-repair"
    );
    expect(parsed.name).toBe("Sewer Line Repair FAQs");

    // 2 base FAQs + 2 real GSC FAQs for /services/sewer-line-repair = 4 total
    expect(parsed.mainEntity).toHaveLength(4);
    for (const entity of parsed.mainEntity) {
      expect(entity["@type"]).toBe("Question");
      expect(entity.acceptedAnswer["@type"]).toBe("Answer");
      expect(entity.acceptedAnswer.text).not.toContain("](/");
      expect(`${entity.name} ${entity.acceptedAnswer.text}`).not.toMatch(
        /free estimat|best in town|cheapest|lowest price|senior discount|guaranteed|#1\s+plumb|\$/i
      );
      // Every schema question must also exist in the SSR HTML for Google Rich Results parity
      expect(html).toContain(entity.name);
    }
  });

  it("omits JSON-LD script when includeSchema is false while still rendering accessible accordion markup", () => {
    const html = renderToStaticMarkup(
      FAQSection({
        faqs: [
          {
            question: "What causes sudden low water pressure?",
            answer:
              "A closed shutoff valve, failing PRV, or hidden supply leak can reduce whole-home water pressure.",
          },
        ],
        includeSchema: false,
      })
    );

    expect(html).not.toContain("application/ld+json");
    expect(html).toContain("What causes sudden low water pressure?");
    expect(html).toContain("<details");
    expect(html).toContain("<summary");
    expect(html).toContain("open=\"\"");
  });

  it("accepts the items prop alias and emits valid FAQPage JSON-LD", () => {
    const html = renderToStaticMarkup(
      FAQSection({
        items: [
          {
            question: "Do you service tankless water heaters in Houston?",
            answer:
              "Independent local technicians inspect, descale, and repair tankless gas and electric water heaters across Greater Houston.",
          },
        ],
        title: "Water Heater FAQs",
      })
    );

    const scriptMatch = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    expect(scriptMatch).not.toBeNull();
    const parsed = JSON.parse(scriptMatch![1]);
    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed.mainEntity).toHaveLength(1);
    expect(parsed.mainEntity[0].name).toBe(
      "Do you service tankless water heaters in Houston?"
    );
  });

  it("returns null cleanly when no valid FAQ entries are provided", () => {
    const result = FAQSection({ faqs: [] });
    expect(result).toBeNull();
  });

  it("deduplicates overlapping page FAQs and GSC FAQs while preserving compliant metadata", () => {
    const merged = resolveFaqSectionItems(
      [
        {
          question:
            "When does a Houston home need emergency sewer repipe or sewer line replacement?",
          answer:
            "Call (877) 587-3986 for fast local response when a camera inspection reveals collapsed piping.",
        },
      ],
      "/services/sewer-line-repair"
    );

    // Should deduplicate the matching GSC question and append only the second unique GSC FAQ
    expect(merged).toHaveLength(2);

    const schema = faqPageSchema(merged, {
      url: "https://www.piperesque.com/services/sewer-line-repair",
      name: "Sewer Line Repair FAQs",
    });
    expect(schema.mainEntity).toHaveLength(2);
    expect(schema.url).toBe(
      "https://www.piperesque.com/services/sewer-line-repair"
    );
  });
});
