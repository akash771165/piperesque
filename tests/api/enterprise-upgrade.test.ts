import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { HOUSTON_AREAS } from "@/data/areas";
import { ENTERPRISE_SERVICES } from "@/data/services";
import { buildPageGraphSchema, serializeJsonLdSafe } from "@/lib/seo/graph-schema";
import {
  createCitation,
  createDispatchLead,
  deleteCitation,
  isSafeHttpUrl,
  listCallEvents,
  listCitations,
  listDispatchLeads,
  recordCallEvent,
  updateCitation,
} from "@/lib/db";

const tempDirs: string[] = [];

function createTempRoot(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "piperesque-enterprise-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("Enterprise 5-Pillar Data & Schema Integrity", () => {
  it("defines 16 unique Greater Houston areas with ZIPs, soil/water profiles, and 3 unique FAQs each", () => {
    expect(HOUSTON_AREAS).toHaveLength(16);
    const slugs = new Set(HOUSTON_AREAS.map((a) => a.slug));
    expect(slugs.size).toBe(16);

    for (const area of HOUSTON_AREAS) {
      expect(area.zipCodes.length).toBeGreaterThanOrEqual(2);
      expect(area.faqs).toHaveLength(3);
      expect(area.pricingTable.length).toBeGreaterThanOrEqual(4);
      expect(area.safetyChecklist.length).toBeGreaterThanOrEqual(4);
      expect(area.adjacentSlugs.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("defines 8 unique high-ticket enterprise services with pricing tables and safety checklists", () => {
    expect(ENTERPRISE_SERVICES).toHaveLength(8);
    const expectedSlugs = [
      "burst-pipe-repair",
      "water-heater-repair",
      "slab-leak-detection",
      "sewer-drain-cleaning",
      "gas-line-repair",
      "tankless-water-heater",
      "emergency-drain-cleaning",
      "24-7-emergency-plumber",
    ];
    expect(ENTERPRISE_SERVICES.map((s) => s.slug)).toEqual(expectedSlugs);
    for (const svc of ENTERPRISE_SERVICES) {
      expect(svc.pricingTable.length).toBeGreaterThanOrEqual(4);
      expect(svc.safetyChecklist.length).toBeGreaterThanOrEqual(4);
      expect(svc.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("builds valid @graph JSON-LD with Plumber, Service, BreadcrumbList, FAQPage, and safe escaping", () => {
    const schema = buildPageGraphSchema({
      pageUrl: "https://www.piperesque.com/areas/katy",
      pageName: "24/7 Emergency Plumber in Katy, TX",
      description: "Test <script>alert(1)</script> description",
      areaServedName: "Katy",
      areaServedZips: ["77449", "77494"],
      breadcrumbs: [
        { name: "Home", url: "https://www.piperesque.com/" },
        { name: "Katy", url: "https://www.piperesque.com/areas/katy" },
      ],
      faqs: [{ question: "Q1?", answer: "A1" }],
    });

    const graph = schema["@graph"] as Array<Record<string, unknown>>;
    const types = graph.map((node) => node["@type"]);
    expect(types).toEqual(["Plumber", "Service", "BreadcrumbList", "FAQPage"]);

    const serialized = serializeJsonLdSafe(schema);
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003cscript>");
  });
});

describe("Database & Off-Page Citations Storage", () => {
  it("blocks javascript: and data: URLs in isSafeHttpUrl", () => {
    expect(isSafeHttpUrl("https://www.piperesque.com/")).toBe(true);
    expect(isSafeHttpUrl("http://example.com/list")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
  });

  it("records call events, dispatch leads, and executes citations CRUD cleanly", async () => {
    const rootDir = createTempRoot();
    const env = {} as NodeJS.ProcessEnv;

    await recordCallEvent(
      {
        eventType: "hero_call_click",
        phoneNumber: "+18775873986",
        pagePath: "/areas/katy",
        placement: "area_hero_katy",
        serviceSlug: null,
        areaSlug: "katy",
        ga4PropertyId: "545324869",
        referrer: null,
        deviceType: "mobile",
        ipHash: "abc123",
        userAgentHash: "def456",
        metadata: {},
      },
      { rootDir, env }
    );
    const eventsRes = await listCallEvents(10, { rootDir, env });
    expect(eventsRes.events).toHaveLength(1);
    expect(eventsRes.events[0]?.areaSlug).toBe("katy");

    await createDispatchLead(
      {
        fullName: "Taylor Morgan",
        phone: "7135550199",
        email: null,
        zipCode: "77008",
        serviceSlug: "burst-pipe-repair",
        serviceLabel: "Emergency Burst Pipe Repair",
        areaSlug: "the-heights",
        urgency: "emergency",
        issueSummary: "Attic pipe leaking",
        sourcePage: "/areas/the-heights",
        consentAccepted: true,
        qualificationStatus: "QUALIFIED",
        dispatchStatus: "NEW",
        ipHash: "abc123",
      },
      { rootDir, env }
    );
    const leadsRes = await listDispatchLeads(10, { rootDir, env });
    expect(leadsRes.leads).toHaveLength(1);
    expect(leadsRes.leads[0]?.zipCode).toBe("77008");

    const created = await createCitation(
      {
        directoryName: "Greater Houston Partnership",
        domain: "https://www.houston.org/",
        listingUrl: "https://www.houston.org/directory",
        targetUrl: "https://www.piperesque.com/houston-plumbing-cost-guide",
        category: "texas_directory",
        anchorText: "2026 Houston Plumbing Cost Report",
        linkType: "dofollow",
        status: "prospect",
        domainRating: 72,
        napConsistent: true,
        contactEmail: null,
        outreachDate: "2026-12-02",
        verifiedAt: null,
        notes: "Initial pitch",
      },
      { rootDir, env }
    );
    expect(created.record.domain).toBe("houston.org");

    const updated = await updateCitation(
      created.record.id,
      { status: "live" },
      { rootDir, env }
    );
    expect(updated.record?.status).toBe("live");
    expect(updated.record?.verifiedAt).toBeTruthy();

    const listed = await listCitations({ rootDir, env });
    expect(listed.citations).toHaveLength(1);

    const removed = await deleteCitation(created.record.id, { rootDir, env });
    expect(removed.deleted).toBe(true);
  });
});
