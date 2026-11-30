import type { FAQItem } from "@/lib/seo/schema";
import { enforceAffiliateCompliance } from "@/lib/growth/closed-loop-store";

/**
 * Real Google Search Console (GSC) query-driven, strictly affiliate-compliant
 * FAQs for PipeResque's top 10 organic landing pages across Houston & Cypress, TX.
 * Every Q&A avoids prohibited superlatives and dollar pricing while reinforcing
 * 24/7 emergency dispatch, fast local response, and direct phone CTA (877) 587-3986.
 */
export const GSC_TOP_PAGE_FAQS: Record<string, FAQItem[]> = {
  "/services/sewer-line-repair": [
    {
      question:
        "When does a Houston home need emergency sewer repipe or sewer line replacement?",
      answer:
        "An emergency sewer repipe or line replacement is typically evaluated when a video camera inspection reveals collapsed cast-iron piping, severe root intrusion, or multiple separated joints caused by shifting Houston clay soil. Call (877) 587-3986 for fast local response from licensed local technicians.",
    },
    {
      question:
        "Can residential hydro-jetting clear a main sewer line backup in Houston, TX?",
      answer:
        "High-pressure residential hydro-jetting often clears heavy grease buildup, scale, and early tree roots without digging when the pipe remains structurally intact. Independent licensed Houston technicians typically run a sewer camera first to confirm whether hydro-jetting or structural repair is safer. Call (877) 587-3986 for same-day service.",
    },
  ],
  "/location/houston/emergency-plumbing": [
    {
      question:
        "How do I reach a 24-hour emergency plumber in Houston, TX right now?",
      answer:
        "Shut off your nearest fixture valve or main house water shutoff to slow active flooding, then call (877) 587-3986 for 24/7 emergency dispatch connection with licensed local technicians serving Houston & surrounding areas.",
    },
    {
      question:
        "What should I do during a burst pipe or sudden water leak in Houston?",
      answer:
        "Close the main water shutoff valve immediately, turn off nearby electrical breakers if water reaches outlets, open a low cold-water tap to relieve line pressure, and call (877) 587-3986 to request fast local response and same-day emergency pipe repair.",
    },
  ],
  "/blog/sewer-line-repair-houston-tx": [
    {
      question:
        "When is a Houston sewer reroute recommended over under-slab excavation?",
      answer:
        "Independent Houston plumbers may evaluate a sewer reroute around the foundation perimeter when older under-slab cast-iron drains have multiple breaks or bellies that make tunneling beneath interior flooring impractical. Call (877) 587-3986 to connect with licensed local technicians for a camera evaluation.",
    },
    {
      question:
        "How fast should I act on an emergency sewer backup in Houston, TX?",
      answer:
        "Pause washing machines, dishwashers, and showers immediately when wastewater backs up into floor drains or downstairs tubs, avoid caustic drain chemicals, and call (877) 587-3986 for 24/7 emergency dispatch and same-day local sewer diagnostics.",
    },
  ],
  "/location/houston/leak-detection": [
    {
      question:
        "How does non-invasive underground water leak detection work in Houston, TX?",
      answer:
        "Licensed local technicians isolate hot and cold supply lines, run pressure checks, and use acoustic listening equipment or thermal imaging to locate hidden under-slab or yard leaks without unnecessary demolition. Call (877) 587-3986 to request same-day leak detection in Houston & surrounding areas.",
    },
    {
      question:
        "Can local Houston specialists inspect suspected gas and water pipe leaks?",
      answer:
        "If you smell gas, evacuate immediately and alert your gas utility before requesting licensed line pressure testing. For hidden water line leaks, warm slab spots, or unexplained water bill spikes, call (877) 587-3986 for fast local response.",
    },
  ],
  "/services/emergency-plumbing": [
    {
      question:
        "Which urgent plumbing repairs qualify for 24/7 emergency dispatch in Houston?",
      answer:
        "Active burst pipes, major supply-line leaks, raw sewage backups, overflowing toilets that cannot be isolated, and leaking attic or gas water heaters require immediate attention. Call (877) 587-3986 anytime to connect with licensed local technicians serving Houston & surrounding areas.",
    },
    {
      question:
        "Are licensed local technicians available for Northeast, West, and Greater Houston emergencies?",
      answer:
        "PipeResque connects homeowners across Central, Northeast, Northwest, and Greater Houston—including Katy, Cypress, Sugar Land, Spring, and Pearland—with independent local plumbers for fast local response and same-day service. Call (877) 587-3986 now.",
    },
  ],
  "/location/houston/water-heater-repair": [
    {
      question:
        "Do Houston plumbers handle gas hot water heater repair and thermal expansion tank issues?",
      answer:
        "Yes. Independent licensed local technicians diagnose pilot light and thermocouple failures, faulty gas control valves, leaking temperature-pressure relief valves, and waterlogged thermal expansion tanks across Houston, TX. Call (877) 587-3986 for same-day service.",
    },
    {
      question:
        "How often should Houston homeowners schedule water heater maintenance?",
      answer:
        "Annual sediment flushing and anode-rod checks help combat Houston hard-water mineral buildup, reduce rumbling noises, and protect attic drain pans from unexpected tank leaks. Call (877) 587-3986 to connect with local water heater technicians.",
    },
  ],
  "/service-areas/cypress": [
    {
      question:
        "Can I reach a 24-hour emergency plumber in Cypress, TX (77410, 77429, 77433)?",
      answer:
        "Yes. Call (877) 587-3986 anytime for 24/7 emergency dispatch referral connecting Cypress and Northwest Harris County homeowners with independent licensed local technicians for burst pipes, main sewer stoppages, and water heater leaks.",
    },
    {
      question:
        "What plumbing repairs are most urgent for Cypress, TX homes?",
      answer:
        "Cypress homeowners frequently request same-day service for main sewer line backups caused by shifting clay soil, pressure-reducing valve (PRV) failures on high-PSI MUD supply lines, slab leaks, and attic water heater leaks. Call (877) 587-3986 for fast local response.",
    },
  ],
  "/location/houston/drain-cleaning": [
    {
      question:
        "How do I know whether my Houston home needs drain cleaning or repiping?",
      answer:
        "Isolated kitchen or bath clogs typically clear with mechanical snaking or hydro-jetting, whereas recurring multi-fixture backups, persistent sewage odors, or collapsed cast-iron drain sections may require localized pipe repair or repiping confirmed by camera inspection. Call (877) 587-3986 for fast local response.",
    },
    {
      question:
        "Is residential hydro-jetting safe for clogged drains in Houston, TX?",
      answer:
        "Licensed local technicians inspect drain age and pipe material before using high-pressure hydro-jetting so grease, scale, and root buildup are thoroughly scoured without stressing fragile piping. Call (877) 587-3986 to request same-day drain clearing.",
    },
  ],
  "/blog/emergency-plumber-near-me-houston": [
    {
      question:
        "How quickly can I connect with a 24-hour plumber in Houston & surrounding areas?",
      answer:
        "Call (877) 587-3986 anytime for 24/7 emergency dispatch referral to independent licensed local technicians serving Houston, Cypress, Katy, Sugar Land, Spring, and Pearland. Arrival windows depend on live contractor availability and traffic.",
    },
    {
      question:
        "What information helps speed up an urgent burst pipe or leak dispatch call?",
      answer:
        "Have your Houston ZIP code, whether your main water shutoff valve is closed, which fixtures or ceilings are affected, and whether a gas water heater is involved ready when calling (877) 587-3986 for fast local response.",
    },
  ],
  "/location/houston/sewer-line-repair": [
    {
      question:
        "What emergency sewer services are available for Houston homes with active backups?",
      answer:
        "Independent licensed local technicians provide cleanout pressure relief, high-definition sewer camera inspections, hydro-jetting for grease and tree roots, trenchless CIPP relining, and broken sewer line repair across Houston, TX. Call (877) 587-3986 for 24/7 emergency dispatch.",
    },
    {
      question:
        "How can Houston homeowners tell if a buried sewer line is broken vs. clogged?",
      answer:
        "Recurring backups shortly after snaking, foul odors near the slab, soggy yard spots above the sewer lateral, and multiple slow drains at once often signal a cracked, offset, or bellied sewer pipe that requires camera verification. Call (877) 587-3986 for same-day service.",
    },
  ],
  "/location/cypress/sewer-line-repair": [
    {
      question:
        "Why do main sewer stoppages happen often in Cypress, TX (77410, 77429, 77433)?",
      answer:
        "Expansive Northwest Harris County clay soil shifts seasonally beneath Cypress yards, creating pipe bellies, offset PVC joints, and root intrusion near rear cleanouts. Call (877) 587-3986 for fast local response and sewer camera diagnostics.",
    },
    {
      question:
        "Can a Cypress sewer lateral be cleared or repaired without trenching the entire yard?",
      answer:
        "Licensed local technicians inspect the line with a video camera first to determine whether hydro-jetting, localized spot repair, or trenchless relining can restore flow cleanly. Call (877) 587-3986 for same-day service.",
    },
  ],
  "/location/houston/expansion-tank-repair": [
    {
      question:
        "What are the signs a thermal expansion tank has failed in a Houston home?",
      answer:
        "Common signs include water dripping from the water heater T&P relief valve, banging pipes (water hammer), pressure spikes when hot water turns on, or a tank that sounds solid instead of hollow when tapped. Call (877) 587-3986 for same-day expansion tank repair.",
    },
    {
      question:
        "Does Texas plumbing code require an expansion tank on closed Houston water systems?",
      answer:
        "Homes with a pressure-reducing valve (PRV) or backflow preventer create a closed plumbing loop where expanding hot water needs a properly pressurized thermal expansion tank to protect pipes and attic heaters. Call (877) 587-3986 to reach licensed local technicians.",
    },
  ],
  "/location/hedwig-village/sewer-line-repair": [
    {
      question:
        "Do mature live oaks in Hedwig Village (77024) commonly damage sewer lines?",
      answer:
        "Yes. Mature oak roots and shifting West Houston clay frequently infiltrate older cast-iron and clay sewer joints across Hedwig Village. Call (877) 587-3986 for 24/7 emergency dispatch and video camera inspection.",
    },
    {
      question:
        "Is trenchless sewer line replacement available for Hedwig Village estates?",
      answer:
        "Depending on pipe slope and structural findings on camera, licensed local technicians often evaluate cured-in-place pipe (CIPP) relining or pipe bursting to protect driveways and mature landscaping. Call (877) 587-3986 now.",
    },
  ],
  "/location/memorial-city/leak-detection": [
    {
      question:
        "How do technicians pinpoint a slab leak in Memorial City (77024, 77055) without breaking floors?",
      answer:
        "Licensed local technicians use static pressure isolation, electronic acoustic listening sensors, and thermal imaging to locate hidden hot or cold under-slab leaks accurately before repair. Call (877) 587-3986 for fast local response.",
    },
    {
      question:
        "What signs suggest a hidden water leak in a Memorial City home?",
      answer:
        "Watch for sudden water bill spikes, warm spots on tile or wood flooring, damp baseboards, or a spinning curbside water meter with all indoor fixtures shut off. Call (877) 587-3986 for same-day service.",
    },
  ],
  "/location/huntwick-forest/drain-cleaning": [
    {
      question:
        "Why do drains repeatedly clog in Huntwick Forest (77069) homes?",
      answer:
        "Many 1970s–1980s Huntwick Forest properties have original cast-iron branch drains and nearby hardwood roots that trap grease and scale inside main sewer lines. Call (877) 587-3986 for same-day drain cleaning and camera checks.",
    },
    {
      question:
        "When should Huntwick Forest homeowners choose hydro-jetting over cable snaking?",
      answer:
        "If the same sink, tub, or main cleanout backs up repeatedly within weeks of snaking, high-pressure hydro-jetting can scour wall buildup and fine roots cleanly after a camera check confirms pipe integrity. Call (877) 587-3986.",
    },
  ],
  "/location/houston/polybutylene-pipe-replacement": [
    {
      question:
        "How can I tell if my Houston home has gray polybutylene water pipes?",
      answer:
        "Check exposed water lines near your water heater, attic, or shutoff valves for flexible dull-gray plastic piping stamped with 'PB2110', commonly installed in Greater Houston homes built between 1978 and 1995. Call (877) 587-3986 to schedule an inspection with licensed local technicians.",
    },
    {
      question:
        "Why do Houston homeowners replace polybutylene lines with PEX-A or copper?",
      answer:
        "Chlorinated municipal water oxidizes polybutylene from the inside out, causing sudden micro-fractures and ceiling leaks. Upgrading to PEX-A or Type L copper improves reliability and insurance eligibility. Call (877) 587-3986 for same-day local consultation.",
    },
  ],
  "/location/houston/hydro-jetting": [
    {
      question:
        "What blockages does residential hydro-jetting clear in Houston, TX?",
      answer:
        "High-pressure hydro-jetting flushes solidified kitchen grease, soap sludge, mineral scale, and intrusive tree roots from full pipe walls rather than punching a temporary hole. Call (877) 587-3986 for same-day service from licensed local technicians.",
    },
    {
      question:
        "Do Houston plumbers run a sewer camera before hydro-jetting?",
      answer:
        "Yes. Licensed local technicians inspect the line with a camera first to confirm there are no collapsed sections and tailor water pressure safely to cast-iron or PVC piping. Call (877) 587-3986 now.",
    },
  ],
  "/location/spring/emergency-plumbing": [
    {
      question:
        "Can I reach a 24/7 emergency plumber in Spring, TX (77373, 77379, 77386)?",
      answer:
        "Yes. Call (877) 587-3986 anytime for 24/7 emergency dispatch referral connecting Spring and North Harris County homeowners with licensed local technicians for burst pipes, active leaks, and sewer backups.",
    },
    {
      question:
        "What are the most common plumbing emergencies in Spring, TX?",
      answer:
        "Spring homes frequently face pine-root main sewer backups, winter freeze pipe bursts in uninsulated attics, leaking water heaters, and sudden shutoff valve failures. Call (877) 587-3986 for fast local response.",
    },
  ],
  "/location/katy/sewer-line-repair": [
    {
      question:
        "What causes main sewer line backups in Katy, TX (77449, 77494)?",
      answer:
        "Shifting West Houston clay soils, backyard tree roots, and grease accumulation in rear-yard cleanouts frequently cause offset joints, bellies, and recurring main line stoppages in Katy homes. Call (877) 587-3986 for same-day service.",
    },
    {
      question:
        "How do Katy plumbers diagnose whether a sewer line needs jetting or repair?",
      answer:
        "Licensed local technicians insert a sewer camera through your ground-level cleanout to pinpoint blockages, root intrusion, or structural cracks before recommending hydro-jetting, spot repair, or trenchless relining. Call (877) 587-3986.",
    },
  ],
  "/location/sugar-land/emergency-plumbing": [
    {
      question:
        "How quickly can I reach a 24/7 emergency plumber in Sugar Land, TX (77478, 77479)?",
      answer:
        "Close your nearest fixture or main home water valve first, then call (877) 587-3986 for 24/7 emergency dispatch referral to licensed local technicians serving Sugar Land and Fort Bend County.",
    },
    {
      question:
        "What plumbing emergencies are common in Sugar Land neighborhoods?",
      answer:
        "Sugar Land homeowners often need urgent help for under-slab copper pinhole leaks, leaking attic gas water heaters, burst supply lines, and main sewer backups near mature oak trees. Call (877) 587-3986 for fast local response.",
    },
  ],
};

function normalizePath(pagePath: string): string {
  const trimmed = pagePath.trim();
  if (!trimmed || trimmed === "/") return "/";
  return trimmed.replace(/\/+$/, "");
}

function stripMarkdownLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");
}

export function sanitizeFaqItem(item: FAQItem): FAQItem {
  return {
    question: enforceAffiliateCompliance(stripMarkdownLinks(item.question)),
    answer: enforceAffiliateCompliance(stripMarkdownLinks(item.answer)),
  };
}

export function getGscFaqsForPage(pagePath: string): FAQItem[] {
  const normalized = normalizePath(pagePath);
  return (GSC_TOP_PAGE_FAQS[normalized] ?? []).map(sanitizeFaqItem);
}

/**
 * Merges page-specific FAQs with real GSC-query FAQs for the given path,
 * deduplicating by normalized question text and enforcing affiliate compliance.
 */
export function mergeCompliantFaqs(
  baseFaqs: FAQItem[],
  pagePath?: string
): FAQItem[] {
  const gscFaqs = pagePath ? getGscFaqsForPage(pagePath) : [];
  const seen = new Set<string>();
  const merged: FAQItem[] = [];

  for (const rawItem of [...baseFaqs, ...gscFaqs]) {
    const cleaned = sanitizeFaqItem(rawItem);
    if (!cleaned.question || !cleaned.answer) continue;
    const key = cleaned.question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(cleaned);
  }

  return merged;
}
