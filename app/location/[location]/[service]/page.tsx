import type { Metadata } from "next";

import { notFound } from "next/navigation";

import Link from "next/link";



import Navbar from "@/components/layout/navbar";

import Footer from "@/components/layout/footer";

import CTA from "@/components/sections/cta";

import FAQSection from "@/components/sections/faq-section";

import BreadcrumbSchema from "@/components/seo/breadcrumb-schema";

import JsonLd from "@/components/seo/json-ld";

import EmergencyTriageBox from "@/components/seo/EmergencyTriageBox";

import PlumbingJsonLd from "@/components/seo/PlumbingJsonLd";

import LeadSmartEmbedSection from "@/components/contact/leadsmart-embed-section";



import { services } from "@/lib/data/services";
import { getPageSeoOverride } from "@/lib/growth/closed-loop-store";
import { mergeCompliantFaqs } from "@/lib/seo/gsc-faqs";
import { locations, locationContent } from "@/lib/data/locations";
import { siteConfig } from "@/lib/config/site";



type Props = {

  params: Promise<{

    location: string;

    service: string;

  }>;

};



type FAQItem = {

  question: string;

  answer: string;

};



type ServiceContent = {

  intro: string;

  urgencyTitle: string;

  urgencyText: string;

  problemsTitle: string;

  problems: string[];

  processTitle: string;

  process: {

    title: string;

    description: string;

  }[];

  localTitle: string;

  localText: string;

  costTitle: string;

  costText: string;

  costFactors: string[];

  faqs: FAQItem[];

};



const baseUrl = "https://www.piperesque.com";



const indexableCoreServices = new Set([
  "emergency-plumbing",
  "sewer-line-repair",
  "drain-cleaning",
  "leak-detection",
  "water-heater-repair",
  "pipe-repair",
]);

const relatedBlogsByService: Record<string, { title: string; href: string }[]> = {
  "emergency-plumbing": [
    { title: "Emergency Plumber Near Me: 3-Minute Shutoff & Vetting Guide", href: "/blog/emergency-plumber-near-me-houston" },
    { title: "How to Shut Off Your Main Water Valve in Houston", href: "/blog/how-to-shut-off-main-water-houston" },
    { title: "Sewer Line Repair & Emergency Backup Guide", href: "/blog/sewer-line-repair-houston-tx" },
    { title: "Cypress, TX Plumbing & Sewer Stoppage Help", href: "/service-areas/cypress" },
  ],
  "sewer-line-repair": [
    { title: "Sewer Line Repair Guide: Clay Soil, Stoppages & Costs", href: "/blog/sewer-line-repair-houston-tx" },
    { title: "Sewer Line Repair Services in Houston", href: "/services/sewer-line-repair" },
    { title: "Cypress, TX Sewer Stoppage & Plumbing Help", href: "/service-areas/cypress" },
    { title: "Sewer Camera Inspection Before Repair", href: "/blog/sewer-camera-inspection-houston" },
  ],
  "drain-cleaning": [
    { title: "Drain Cleaning vs. Main Sewer Stoppages", href: "/blog/drain-cleaning-houston-tx" },
    { title: "Sewer Line Repair Guide: Clay Soil & Tree Roots", href: "/blog/sewer-line-repair-houston-tx" },
    { title: "Hydro-Jetting Sewer Lines in Greater Houston", href: "/blog/hydro-jetting-sewer-lines-houston" },
    { title: "Cypress, TX Plumbing & Drain Clearing Help", href: "/service-areas/cypress" },
  ],
  "leak-detection": [
    { title: "Hidden Leak Detection & Plumbing Inspection Guide", href: "/blog/leak-detection-houston-tx" },
    { title: "Slab Leak Repair & Rerouting Options", href: "/blog/slab-leak-repair-houston-tx" },
    { title: "High Water Bill? How to Spot Hidden Leaks", href: "/blog/high-water-bill-hidden-leak-houston" },
    { title: "Emergency Plumbing Services in Houston", href: "/services/emergency-plumbing" },
  ],
  "water-heater-repair": [
    { title: "Gas & Electric Water Heater Repair Guide", href: "/blog/water-heater-repair-houston-tx" },
    { title: "Tankless Water Heater Descaling & Repairs", href: "/blog/tankless-water-heater-repair-houston" },
    { title: "Attic Water Heater Texas Code Essentials", href: "/blog/attic-water-heater-code-requirements-houston" },
    { title: "Emergency Plumbing in Houston, TX", href: "/services/emergency-plumbing" },
  ],
  "pipe-repair": [
    { title: "Burst Pipe Repair & Emergency Shutoff", href: "/blog/burst-pipe-repair-houston-tx" },
    { title: "PEX vs. Copper Repiping Comparison", href: "/blog/pex-vs-copper-repipe-houston" },
  ],
  "expansion-tank-repair": [
    { title: "Attic Water Heater Texas Code Essentials", href: "/blog/attic-water-heater-code-requirements-houston" },
    { title: "Gas & Electric Water Heater Repair Guide", href: "/blog/water-heater-repair-houston-tx" },
    { title: "Houston Water Heater Repair Services", href: "/services/water-heater-repair" },
    { title: "Emergency Plumbing in Houston, TX", href: "/services/emergency-plumbing" },
  ],
  "polybutylene-pipe-replacement": [
    { title: "Polybutylene Pipe Replacement Guide in Houston", href: "/blog/polybutylene-pipe-replacement-houston" },
    { title: "PEX vs. Copper Repiping Comparison", href: "/blog/pex-vs-copper-repipe-houston" },
    { title: "Burst Pipe Repair & Emergency Shutoff", href: "/blog/burst-pipe-repair-houston-tx" },
    { title: "Emergency Plumbing in Houston, TX", href: "/services/emergency-plumbing" },
  ],
  "hydro-jetting": [
    { title: "Hydro-Jetting Sewer Lines in Greater Houston", href: "/blog/hydro-jetting-sewer-lines-houston" },
    { title: "Sewer Camera Inspection Before Repair", href: "/blog/sewer-camera-inspection-houston" },
    { title: "Drain Cleaning vs. Main Sewer Stoppages", href: "/blog/drain-cleaning-houston-tx" },
    { title: "Houston Sewer Line Repair Services", href: "/services/sewer-line-repair" },
  ],
};

const supportedServices = [
  "emergency-plumbing",
  "sewer-line-repair",
  "drain-cleaning",
  "leak-detection",
  "water-heater-repair",
  "pipe-repair",
  "toilet-repair",
  "faucet-repair",
  "commercial-plumbing",
  "residential-plumbing",
  "expansion-tank-repair",
  "polybutylene-pipe-replacement",
  "hydro-jetting",
];

const PROGRAMMATIC_PAGE_METADATA: Record<
  string,
  { title: string; description: string }
> = {
  "/location/cypress/sewer-line-repair": {
    title: "24/7 Sewer Line Repair Cypress, TX | Fast Local Dispatch",
    description:
      "Sewer stoppage or backup in Cypress, TX (77410, 77429, 77433)? Fast local response & camera checks from licensed local technicians. Call (877) 587-3986.",
  },
  "/location/houston/expansion-tank-repair": {
    title: "Expansion Tank Repair Houston, TX | Same-Day Service",
    description:
      "Leaking water heater relief valve or high water pressure in Houston, TX? Get same-day expansion tank repair from licensed local pros. Call (877) 587-3986.",
  },
  "/location/hedwig-village/sewer-line-repair": {
    title: "Sewer Line Repair Hedwig Village, TX | 24/7 Dispatch",
    description:
      "Sewer backup or root-damaged lateral in Hedwig Village, TX (77024)? Fast local response, camera checks & relining from licensed pros. Call (877) 587-3986.",
  },
  "/location/memorial-city/leak-detection": {
    title: "24/7 Leak Detection Memorial City, TX | Fast Response",
    description:
      "High water bill or warm slab floor in Memorial City, TX (77024, 77055)? Non-invasive leak detection by licensed local technicians. Call (877) 587-3986.",
  },
  "/location/huntwick-forest/drain-cleaning": {
    title: "Drain Cleaning Huntwick Forest, TX | Same-Day Service",
    description:
      "Clogged drains or main line backup in Huntwick Forest, TX (77069)? Fast local response, snaking & hydro-jetting from licensed pros. Call (877) 587-3986.",
  },
  "/location/houston/polybutylene-pipe-replacement": {
    title: "Polybutylene Pipe Replacement Houston, TX | Local Pros",
    description:
      "Gray polybutylene water pipes leaking in Houston, TX? Upgrade to PEX or copper with licensed local technicians in Houston & nearby. Call (877) 587-3986.",
  },
  "/location/houston/hydro-jetting": {
    title: "24/7 Hydro-Jetting Houston, TX | Same-Day Drain Help",
    description:
      "Stubborn grease, scale, or tree roots blocking Houston drains? Get same-day residential hydro-jetting from licensed local technicians. Call (877) 587-3986.",
  },
  "/location/spring/emergency-plumbing": {
    title: "24/7 Emergency Plumber Spring, TX | Fast Local Dispatch",
    description:
      "Burst pipe, active leak, or backup in Spring, TX (77373, 77379, 77386)? 24/7 emergency dispatch & same-day service from licensed pros. Call (877) 587-3986.",
  },
  "/location/spring/drain-cleaning": {
    title: "Drain Pipe Repair & Clogged Drain Cleaning Spring TX 24/7",
    description:
      "Slow drains, backed-up tubs, or broken drain pipes in Spring, TX (77373-77389)? Connect 24/7 with an independent local drain pro. Call (877) 587-3986.",
  },
  "/location/katy/sewer-line-repair": {
    title: "24/7 Sewer Line Repair Katy, TX | Fast Local Response",
    description:
      "Main sewer stoppage or backup in Katy, TX (77449, 77494)? Fast local response, camera checks & same-day repair from licensed pros. Call (877) 587-3986.",
  },
  "/location/sugar-land/emergency-plumbing": {
    title: "24/7 Emergency Plumber Sugar Land, TX | Fast Dispatch",
    description:
      "Burst pipe, leak, or backup in Sugar Land, TX (77478, 77479)? 24/7 emergency dispatch & same-day service from licensed technicians. Call (877) 587-3986.",
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  const routes: { location: string; service: string }[] = [];
  for (const loc of locations) {
    for (const s of supportedServices) {
      routes.push({
        location: loc.slug,
        service: s,
      });
    }
  }
  return routes;
}



const serviceContent: Record<string, ServiceContent> = {

  "emergency-plumbing": {

    intro:

      "Facing a burst pipe, active water leak, main sewer backup, or leaking water heater in Houston? Shut off your nearest fixture or main home water valve first, then call (877) 587-3986 or request same-day service below to connect with independent local plumbers offering emergency plumbing services near you.",



    urgencyTitle: "When You May Need Emergency Plumbing in Houston",



    urgencyText:

      "A plumbing emergency is generally a problem that can cause active water damage, wastewater exposure, loss of essential plumbing service, or additional property damage if it is not addressed promptly. The right response depends on the source of the problem, the affected plumbing system, and the severity of the situation.",



    problemsTitle: "Common Emergency Plumbing Problems in Houston",



    problems: [

      "Burst or rapidly leaking water pipes",

      "Sewage backup or wastewater entering the property",

      "Overflowing toilets that cannot be cleared normally",

      "Major leaks around fixtures, valves, or plumbing connections",

      "Sudden loss of water caused by a plumbing-system problem",

      "Water heater leaks causing active water damage",

      "Multiple drains backing up at the same time",

      "Water accumulating around plumbing fixtures or equipment",

    ],



    processTitle: "What to Expect From an Emergency Plumbing Service",



    process: [

      {

        title: "Describe the emergency",

        description:

          "Explain what happened, where the problem is located, which fixtures are affected, and whether water or wastewater is actively causing damage.",

      },

      {

        title: "Stop or reduce water use",

        description:

          "If it is safe to do so, stop using the affected fixture and minimize additional water entering the plumbing system while waiting for professional assistance.",

      },

      {

        title: "Initial assessment",

        description:

          "A plumbing professional can evaluate the visible symptoms and identify the likely source of the plumbing problem.",

      },

      {

        title: "Discuss repair options",

        description:

          "Before authorizing significant work, ask about the diagnosis, repair scope, parts, labor, and applicable service or diagnostic charges.",

      },

      {

        title: "Complete the necessary repair",

        description:

          "The selected provider determines the appropriate repair, replacement, cleaning, or other service based on the condition of the plumbing system.",

      },

      {

        title: "Test the plumbing",

        description:

          "After the work is completed, the provider should verify that the affected plumbing is operating as expected and explain any additional recommendations.",

      },

    ],



    localTitle: "Emergency Plumbing Problems in Houston, TX",



    localText:

      "Houston properties vary in age, construction, plumbing configuration, and maintenance history. Emergency problems may involve water supply lines, fixtures, drainage systems, sewer lines, or water-heating equipment. A prompt professional assessment can help determine whether the problem is isolated or connected to a larger plumbing issue.",



    costTitle: "Emergency Plumbing Cost in Houston",



    costText:

      "Emergency plumbing pricing varies by provider and depends on the type and severity of the problem, time of service, labor, materials, accessibility, equipment, and whether repair or replacement is required. Ask the provider about applicable diagnostic or service fees and understand the expected scope of work before authorizing repairs.",



    costFactors: [

      "Type and severity of the plumbing emergency",

      "Time of day and emergency-service availability",

      "Parts and replacement materials",

      "Accessibility of the affected plumbing",

      "Labor and specialized equipment",

      "Inspection or diagnostic requirements",

      "Repair versus replacement requirements",

      "Extent of water or wastewater damage",

    ],



    faqs: [

      {

        question: "What is considered a plumbing emergency in Houston?",

        answer:

          "Major leaks, burst pipes, sewage backups, severe overflows, water-heater leaks, and plumbing problems causing active property damage may require prompt professional attention.",

      },

      {

        question: "What should I do during a plumbing emergency?",

        answer:

          "Stop using the affected fixture and minimize additional water use when possible. If it is safe to do so, shut off the appropriate water supply and keep people away from contaminated wastewater.",

      },

      {

        question: "How can I reach a 24-hour or after-hours emergency plumber in Houston?",

        answer:

          "You can call PipeResque at (877) 587-3986 or submit the estimate form on this page anytime to seek connection with independent local plumbers in Houston. Each independent provider sets its own after-hours availability, arrival window, and dispatch pricing.",

      },

      {

        question: "How much does emergency plumbing cost in Houston?",

        answer:

          "The cost depends on the plumbing problem, labor, materials, accessibility, equipment, timing, and whether repair or replacement is necessary. Providers determine their own pricing.",

      },

      {

        question: "Should I use chemical drain cleaner during a plumbing emergency?",

        answer:

          "Avoid mixing chemical drain cleaners or repeatedly using harsh chemicals when a serious blockage is present. Chemical residue can create hazardous conditions and may not address the underlying plumbing problem.",

      },

      {

        question: "What if several drains are backing up at the same time?",

        answer:

          "Multiple affected fixtures can indicate a blockage farther down a shared drain or sewer system. Minimize water use and have the plumbing system professionally evaluated.",

      },

      {

        question: "Can a plumbing leak cause serious property damage?",

        answer:

          "Yes. A continuing leak can damage floors, walls, ceilings, cabinets, and personal property. If active water damage is occurring, reducing water flow and seeking prompt professional assistance can help limit further damage.",

      },

      {

        question: "Does Piperesque perform the plumbing repair?",

        answer:

          "Piperesque helps homeowners connect with independent plumbing professionals. Availability, pricing, workmanship, and service terms are determined by the selected provider.",

      },

    ],

  },



  "sewer-line-repair": {

    intro:

      "Dealing with a main sewer stoppage, gurgling toilets, or wastewater rising in a tub in Houston? Stop running washers, dishwashers, and showers immediately, then call (877) 587-3986 or request same-day service below to connect with independent local plumbers for emergency sewer repair, video camera inspections, hydro-jetting, and trenchless line relining.",



    urgencyTitle: "Sewer Line Problems Should Not Be Ignored",



    urgencyText:

      "A blocked, cracked, collapsed, or root-damaged sewer line can affect several fixtures and may allow wastewater to back up into a home. If multiple drains are slow, sewage odors keep returning, or backups happen again after cleaning, the problem may be farther down the sewer line rather than in one fixture. These symptoms are reasons to arrange an assessment; they do not by themselves confirm the exact fault.",



    problemsTitle: "Common Signs of a Sewer Line Problem",



    problems: [

      "Repeated drain backups affecting multiple fixtures",

      "Sewage odors around drains or outside the property",

      "Slow drainage throughout the home",

      "Wastewater backing up into tubs, showers, or floor drains",

      "Unusual changes in toilet flushing or drainage",

      "Recurring sewer problems after previous drain cleaning",

    ],



    processTitle: "Sewer Line Repair Process",



    process: [

      {

        title: "Identify the symptoms",

        description:

          "A provider reviews which fixtures are affected, how often backups occur, and whether the problem is isolated or widespread.",

      },

      {

        title: "Inspect the sewer line",

        description:

          "Depending on the situation, a professional may use specialized inspection equipment to identify blockages, damage, roots, or structural problems.",

      },

      {

        title: "Determine the repair approach",

        description:

          "The appropriate solution can depend on the location and severity of the damage, pipe condition, accessibility, and property layout.",

      },

      {

        title: "Repair or replace the affected section",

        description:

          "The selected provider determines whether cleaning, localized repair, trenching, replacement, or another method is appropriate.",

      },

    ],



    localTitle: "Sewer Line Repair in Houston, TX",



    localText:

      "For Houston, TX homeowners, sewer-line symptoms can come from a localized blockage, a damaged pipe section, root intrusion, a misaligned joint, or another drainage-system issue. Several fixtures backing up at once can point to a shared drain or sewer-line problem, but inspection is needed to identify the cause. Ask the provider what the inspection found, which section is affected, and why the proposed repair method fits the condition of the pipe. Do not assume every backup requires full sewer-line replacement.",



    costTitle: "Sewer Line Repair Cost in Houston",



    costText:

      "Sewer line repair cost in Houston varies by the problem and the property. Price can depend on inspection findings, pipe depth and material, access to the damaged section, excavation needs, labor and equipment, permits where applicable, and whether a spot repair, pipe rehabilitation, or replacement is recommended. Because these details vary, an on-site diagnosis is more reliable than a generic online price. Request a written estimate that separates diagnosis, labor, materials, restoration, and any additional charges.",



    costFactors: [

      "Location and depth of the sewer line",

      "Extent and type of pipe damage",

      "Pipe material and existing plumbing configuration",

      "Inspection and diagnostic requirements",

      "Accessibility and excavation requirements",

      "Repair, replacement, or specialized installation method",

    ],



    faqs: [
      {
        question: "What are the common signs of a sewer line problem?",
        answer:
          "Warning signs can include repeated backups, several slow drains, sewage odors, wastewater coming up through a tub or floor drain, or blockages that return after cleaning. These symptoms can have more than one cause, so an inspection is needed to confirm the source.",
      },
      {
        question: "Do I need sewer line repair or full replacement?",
        answer:
          "Not every sewer problem requires full replacement. A provider should explain the inspection findings, the length and condition of the damaged section, and whether a localized repair, cleaning, rehabilitation, or replacement is suitable. Ask why the recommended option is appropriate for your pipe.",
      },
      {
        question: "How much does sewer line repair cost in Houston, TX?",
        answer:
          "There is no single price that applies to every property. Cost depends on the fault, pipe depth and access, inspection results, materials, labor, equipment, excavation, restoration, and repair method. Request a written estimate after the provider assesses the line.",
      },
      {
        question: "What should I do if sewage is backing up into my home?",
        answer:
          "Stop using water-connected fixtures as much as practical, keep people and pets away from wastewater, and contact a qualified plumbing professional. Avoid contact with sewage and do not use chemical drain cleaners to try to resolve a suspected main sewer-line problem.",
      },
      {
        question: "Can a sewer line be repaired without digging up the whole yard?",
        answer:
          "Sometimes. The available approach depends on the pipe condition, location, access, and the provider's inspection. Ask whether a localized or less-invasive method is appropriate, and have the provider explain its limitations and expected restoration work.",
      },
      {
        question: "Why do sewer backups keep coming back after drain cleaning?",
        answer:
          "A recurring backup may mean the underlying cause was not removed or that there is damage, root intrusion, a misaligned section, or another issue farther along the line. A sewer-line inspection can help distinguish a temporary blockage from a structural problem.",
      },
      {
        question: "Does Piperesque perform sewer line repairs?",
        answer:
          "No. Piperesque is an informational website that helps homeowners connect with independent third-party plumbing providers. Service availability, diagnosis, pricing, workmanship, and terms are determined by the provider you choose.",
      },
    ],


  },

    "drain-cleaning": {

    intro:

      "Slow kitchen sinks, standing shower water, or a main sewer stoppage backing up multiple fixtures in Houston? Avoid harsh chemical drain openers and call (877) 587-3986 or request same-day service below to connect with independent local plumbers for motorized snaking, cleanout clearing, and hydro-jetting.",



    urgencyTitle: "When Drain Cleaning May Be Necessary",



    urgencyText:

      "A slow or blocked drain can result from buildup, foreign material, grease, hair, roots, or a larger drainage problem. If the same drain repeatedly becomes clogged, the underlying cause may need to be investigated rather than repeatedly treating the symptom.",



    problemsTitle: "Common Drain Problems in Houston Homes",



    problems: [

      "Slow kitchen or bathroom drains",

      "Shower drains that repeatedly become blocked",

      "Toilets that clog frequently",

      "Multiple slow drains in the same property",

      "Recurring blockages after temporary clearing",

      "Unusual odors coming from drains",

    ],



    processTitle: "How Professional Drain Cleaning Works",



    process: [

      {

        title: "Identify the blocked fixture",

        description:

          "The provider determines which fixtures are affected and whether the problem appears isolated or connected to a larger drainage system.",

      },

      {

        title: "Assess the blockage",

        description:

          "The likely cause and location of the blockage are considered before selecting a cleaning method.",

      },

      {

        title: "Clear the drain",

        description:

          "Depending on the blockage, the provider may use appropriate mechanical or specialized drain-cleaning equipment.",

      },

      {

        title: "Investigate recurring problems",

        description:

          "If the blockage repeatedly returns, further assessment may be recommended to determine whether a deeper plumbing issue exists.",

      },

    ],



    localTitle: "Drain Cleaning in Houston, TX",



    localText:

      "Drain problems can range from a localized fixture blockage to an issue affecting a larger section of the drainage system. Houston homeowners should pay attention to recurring clogs, multiple slow drains, sewage odors, or backups because these symptoms can indicate a more significant problem.",



    costTitle: "Drain Cleaning Cost in Houston",



    costText:

      "Drain-cleaning prices vary based on the location and severity of the blockage, the equipment required, accessibility, labor, and whether additional inspection or repair is necessary.",



    costFactors: [

      "Location of the blockage",

      "Severity and type of obstruction",

      "Number of affected fixtures",

      "Equipment required to clear the drain",

      "Accessibility of the plumbing",

      "Whether inspection or additional repair is required",

    ],



    faqs: [

      {

        question: "When should I call a plumber for a clogged drain?",

        answer:

          "A professional assessment may be appropriate when a drain is severely blocked, repeatedly clogs, affects multiple fixtures, or is accompanied by sewage odors or wastewater backup.",

      },

      {

        question: "Why does my drain keep getting clogged?",

        answer:

          "Recurring clogs can result from buildup, foreign material, damaged piping, root intrusion, or a larger drainage problem. A professional can evaluate the underlying cause.",

      },

      {

        question: "How do I tell a simple drain clog from a main sewer stoppage in Houston?",

        answer:

          "A single slow sink or tub usually points to a localized P-trap or branch-line clog. When multiple drains back up simultaneously, toilets gurgle while the washer runs, or water rises into a ground-floor tub, the blockage is typically a main sewer stoppage that needs cleanout clearing and a camera inspection.",

      },

      {

        question: "How much does drain cleaning cost in Houston?",

        answer:

          "Pricing depends on the location and severity of the blockage, whether cable snaking or high-pressure hydro-jetting is needed, cleanout access, and whether a sewer camera inspection is requested.",

      },

    ],

  },



  "leak-detection": {

    intro:

      "Noticing an unexplained spike in your water bill, warm spots on a concrete slab floor, or damp drywall in Houston? Check your water meter leak indicator with all fixtures off, then call (877) 587-3986 or request same-day service below to arrange a non-invasive plumbing leak detection and inspection with independent local specialists.",



    urgencyTitle: "Why Early Leak Detection Matters",



    urgencyText:

      "A hidden plumbing leak can continue for an extended period before the source becomes obvious. Water stains, unexplained moisture, unusual odors, changes in water usage, or recurring damp areas can justify a professional inspection.",



    problemsTitle: "Signs You May Have a Hidden Plumbing Leak",



    problems: [

      "Unexplained increases in water usage",

      "Water stains on walls, ceilings, or floors",

      "Damp or unusually wet areas around plumbing fixtures",

      "Musty or persistent moisture-related odors",

      "Sound of running water when fixtures are not being used",

      "Recurring leaks that appear to come back after repair",

    ],



    processTitle: "Professional Leak Detection Process",



    process: [

      {

        title: "Describe the symptoms",

        description:

          "Explain where you have noticed moisture, stains, sounds, odors, or changes in water usage.",

      },

      {

        title: "Inspect accessible plumbing",

        description:

          "The provider evaluates visible fixtures, connections, supply lines, drainage components, and other accessible areas.",

      },

      {

        title: "Locate the likely source",

        description:

          "Depending on the situation, specialized diagnostic methods may be used to identify a hidden leak without unnecessary disruption.",

      },

      {

        title: "Discuss repair options",

        description:

          "Once the source is identified, the provider can explain the appropriate repair or replacement options and expected scope of work.",

      },

    ],



    localTitle: "Leak Detection in Houston, TX",



    localText:

      "Houston properties differ in age, construction, plumbing layout, and previous repair history. A leak may originate from a fixture, supply line, drain connection, water heater, or plumbing located behind walls or beneath other surfaces. Accurate diagnosis is important before major repair work is authorized.",



    costTitle: "Leak Detection Cost in Houston",



    costText:

      "Leak-detection pricing depends on the complexity of the problem, accessibility, diagnostic equipment, labor, and the location of the suspected leak. Ask the provider whether a diagnostic or service fee applies before scheduling the inspection.",



    costFactors: [

      "Location and accessibility of the suspected leak",

      "Complexity of the plumbing system",

      "Diagnostic equipment required",

      "Labor and inspection time",

      "Whether the leak is visible or concealed",

      "Repair or replacement work required after detection",

    ],



    faqs: [

      {

        question: "How do I know if I have a hidden plumbing leak?",

        answer:

          "Water stains, unexplained moisture, unusual odors, unexpected water usage, sounds of running water, and recurring damp areas can be signs of a hidden leak.",

      },

      {

        question: "Can a plumber find a leak behind a wall?",

        answer:

          "Depending on the plumbing configuration and symptoms, a plumbing professional may use specialized diagnostic methods to help locate a concealed leak.",

      },

      {

        question: "What happens during a professional plumbing leak inspection in Houston?",

        answer:

          "An independent leak detection specialist typically verifies water-meter movement, isolates hot and cold supply lines with pressure tests, and uses acoustic listening sensors or infrared thermal imaging to pinpoint hidden pipe or under-slab leaks without unnecessary wall or concrete demolition.",

      },

      {

        question: "How can I check for a hidden water leak before calling a plumber?",

        answer:

          "Turn off all indoor faucets, outdoor irrigation, and ice makers, then watch your curbside water meter dial or flow triangle for 15–30 minutes. Any movement confirms active water loss. You can also check for warm floor spots, hissing behind walls, or damp soil near the foundation.",

      },

      {

        question: "How much does plumbing leak detection cost in Houston?",

        answer:

          "The cost varies according to whether the leak is visible or beneath a concrete slab, diagnostic equipment required (acoustic, thermal, or hydrostatic testing), and accessibility. Independent providers confirm diagnostic fees before beginning work.",

      },

    ],

  },



  "water-heater-repair": {

    intro:

      "No hot water, pilot light going out, or water pooling in your attic drain pan in Houston? If you smell gas, leave immediately and call your utility; for leaking tanks, close the cold-water inlet valve above the heater, then call (877) 587-3986 or request same-day service below for independent gas hot water heater repair, electric, and tankless service.",



    urgencyTitle: "When to Consider Water Heater Repair",



    urgencyText:

      "A water heater can develop problems that range from reduced hot-water production to active leaks. Some issues may be related to components inside the unit, connections, temperature controls, sediment buildup, or the age and condition of the system.",



    problemsTitle: "Common Water Heater Problems",



    problems: [

      "Not enough hot water",

      "Water heater producing inconsistent temperatures",

      "Water leaking around the unit",

      "Unusual popping, banging, or other noises",

      "Water taking unusually long to become hot",

      "Visible corrosion or deterioration around connections",

    ],



    processTitle: "Water Heater Repair Process",



    process: [

      {

        title: "Identify the symptoms",

        description:

          "Describe the hot-water problem, when it started, and whether the unit is leaking or producing unusual sounds.",

      },

      {

        title: "Inspect the water heater",

        description:

          "The provider evaluates the unit, connections, controls, visible components, and surrounding plumbing.",

      },

      {

        title: "Determine the cause",

        description:

          "The diagnosis depends on the water heater type, age, condition, installation, and symptoms being reported.",

      },

      {

        title: "Repair or replacement options",

        description:

          "The provider explains whether repair, component replacement, maintenance, or complete water-heater replacement is appropriate.",

      },

    ],



    localTitle: "Water Heater Repair in Houston, TX",



    localText:

      "Water-heater problems can affect everyday household activities and may become more serious when the unit develops an active leak. Houston homes may use different water-heater types and configurations, so the correct repair depends on the specific equipment installed at the property.",



    costTitle: "Water Heater Repair Cost in Houston",



    costText:

      "Water-heater repair costs vary according to the equipment type, failed component, labor, accessibility, replacement parts, and whether the unit can be repaired or needs replacement. Ask for the diagnosis and expected repair scope before authorizing work.",



    costFactors: [

      "Type and age of the water heater",

      "Failed component or source of the problem",

      "Replacement parts and materials",

      "Labor and accessibility",

      "Diagnostic requirements",

      "Repair versus complete replacement",

    ],



    faqs: [

      {

        question: "Why is my water heater not producing enough hot water?",

        answer:

          "Possible causes vary by water-heater type and can include component problems, temperature settings, sediment, system capacity, or other equipment issues. A professional inspection can identify the likely cause.",

      },

      {

        question: "What causes a gas hot water heater to stop heating or lose its pilot light?",

        answer:

          "Common causes on gas hot water heaters include a worn thermocouple or thermopile, dirty burner assembly, faulty gas control valve, blocked combustion air intake, or heavy mineral sediment insulating the bottom of the tank. An independent licensed plumber can test gas pressure and safety controls safely.",

      },

      {

        question: "What should I do if my attic or garage water heater is leaking?",

        answer:

          "Turn off the cold-water shutoff valve located on the supply pipe above the unit and switch off the gas control valve or dedicated electrical breaker. Check whether the leak comes from a loose fitting, temperature-and-pressure relief valve, or rusted tank bottom, then call (877) 587-3986 to connect with a local technician.",

      },

      {

        question: "Should I repair or replace my water heater?",

        answer:

          "The appropriate choice depends on the unit's age, condition, failure type, repair cost, efficiency, and expected remaining service life. A leaking tank shell typically requires replacement, while failed gas valves, thermostats, elements, or dip tubes can often be repaired.",

      },

      {

        question: "How much does water heater repair cost in Houston?",

        answer:

          "Pricing depends on whether you have a gas tank, electric tank, or tankless system, the failed component, attic or garage accessibility, and Texas code upgrades such as expansion tanks or drain pans.",

      },
    ],
  },
  "pipe-repair": {
    intro:
      "Piperesque connects homeowners with independent plumbing professionals for damaged, corroded, leaking, or burst residential pipes throughout Greater Houston.",
    urgencyTitle: "Signs You Need Professional Pipe Repair",
    urgencyText:
      "A damaged or leaking pipe can cause sudden water damage, mold growth, reduced water pressure, or structural deterioration. Timely inspection helps isolate pipe issues before widespread damage occurs.",
    problemsTitle: "Common Pipe Problems in Houston Homes",
    problems: [
      "Pinhole leaks in copper or galvanized supply lines",
      "Cracked or bursting pipes during sudden cold snaps",
      "Visible corrosion, rust, or mineral scaling on exposed piping",
      "Unexplained drops in household water pressure",
      "Damp drywall, warped baseboards, or water stains on ceilings",
      "Banging, vibrating, or whistling sounds within the plumbing system",
    ],
    processTitle: "Pipe Repair & Replacement Process",
    process: [
      {
        title: "Isolate the water supply",
        description: "Shut off water supply to stop active leaks and prevent further water intrusion.",
      },
      {
        title: "Inspect and locate damage",
        description: "Assess accessible and hidden pipe sections to identify the leak or pipe failure.",
      },
      {
        title: "Recommend repair method",
        description: "Explain whether localized pipe patching, sectional replacement, or repiping is recommended.",
      },
      {
        title: "Execute repair and test",
        description: "Complete the pipe repair using quality fittings and pressure test the system to verify integrity.",
      },
    ],
    localTitle: "Residential Pipe Repair in the Houston Area",
    localText:
      "Houston homes often feature a mix of copper, CPVC, PEX, and older galvanized supply lines. Soil movement and temperature shifts can stress joints and cause fittings to fail. Local plumbing professionals assess pipe condition and recommend durable repairs.",
    costTitle: "Pipe Repair Costs in Houston, TX",
    costText:
      "The cost of repairing or replacing residential pipes depends on pipe material, accessibility behind walls or slabs, repair technique, and the extent of pipe damage.",
    costFactors: [
      "Location and accessibility of the damaged pipe",
      "Pipe material (copper, PEX, CPVC, galvanized)",
      "Extent of damage (single pinhole vs. cracked section)",
      "Drywall, slab, or ceiling access requirements",
      "Labor, permits, and diagnostic inspection",
    ],
    faqs: [
      {
        question: "How quickly should a leaking pipe be repaired?",
        answer:
          "Active pipe leaks should be addressed as quickly as possible. Shut off the water supply to the affected line or the entire house to prevent structural damage while arranging professional repair.",
      },
      {
        question: "Can a cracked pipe be patched or does it need replacement?",
        answer:
          "Temporary clamps or wraps may hold briefly, but professional plumbing contractors typically recommend cutting out the damaged section and installing a new replacement section or fitting for lasting security.",
      },
      {
        question: "What causes pipes to burst or leak in Houston?",
        answer:
          "Common causes include water pressure spikes, corrosion in older pipes, shifting expansive clay soils, age-related joint deterioration, and occasional winter freezes.",
      },
      {
        question: "Does Piperesque repair pipes directly?",
        answer:
          "No. Piperesque is an independent referral directory and does not provide direct plumbing repairs. We connect homeowners with qualified, independent plumbing contractors.",
      },
    ],
  },
  "toilet-repair": {
    intro:
      "Piperesque connects homeowners with local plumbing professionals for toilet repairs, continuous running, clogs, leaks, and fixture replacements across Greater Houston.",
    urgencyTitle: "When to Call for Toilet Repair",
    urgencyText:
      "A toilet that constantly runs can waste hundreds of gallons of water per day, while leaks around the base can compromise flooring and subfloor structures. Prompt repair protects your home and lowers water bills.",
    problemsTitle: "Common Toilet Issues in Residential Homes",
    problems: [
      "Toilet runs continuously or cycles on and off without being used",
      "Water leaking around the base of the toilet onto the bathroom floor",
      "Weak, incomplete, or sluggish flushing action",
      "Persistent clogs that do not respond to a standard plunger",
      "Cracked porcelain bowl, tank, or broken fill/flush valve components",
      "Wobbling or unstable toilet mounting on the bathroom floor flange",
    ],
    processTitle: "Professional Toilet Repair Process",
    process: [
      {
        title: "Initial diagnosis",
        description: "Evaluate flush mechanism, flapper, fill valve, wax seal, and supply lines.",
      },
      {
        title: "Determine cause",
        description: "Identify whether the issue is a worn internal part, clogged drain line, or failed wax ring.",
      },
      {
        title: "Perform repair or replacement",
        description: "Install replacement parts or reset the toilet with a new wax ring and brass mounting hardware.",
      },
      {
        title: "Test operation",
        description: "Check flush performance, fill level, and seal tightness to confirm leak-free operation.",
      },
    ],
    localTitle: "Toilet Repair Services in Houston Communities",
    localText:
      "From historic bungalows in the Heights to modern suburban residences across Katy and Sugar Land, toilet problems can quickly cause bathroom disruptions. Local plumbers carry common replacement components for swift resolution.",
    costTitle: "Toilet Repair Pricing Factors",
    costText:
      "Simple toilet repairs such as replacing a flapper or fill valve are generally low cost, while pulling and resetting a toilet, repairing a cracked flange, or installing a replacement toilet involves more labor and parts.",
    costFactors: [
      "Type of repair (valve replacement, wax ring reset, flange repair)",
      "Cost of replacement parts or new toilet fixture",
      "Accessibility and floor condition under the toilet",
      "Drain line clearing if a clog extends past the toilet trap",
    ],
    faqs: [
      {
        question: "Why is my toilet constantly running?",
        answer:
          "A running toilet is usually caused by a worn flapper that no longer seals properly, an improperly adjusted float, or a malfunctioning fill valve that allows water to continually overflow into the drain tube.",
      },
      {
        question: "What does water around the toilet base mean?",
        answer:
          "Water pooling around the base usually indicates a failed wax ring seal, loose closet bolts, a cracked toilet base, or condensation. A failing wax ring should be replaced promptly to prevent subfloor rot.",
      },
      {
        question: "Is it better to repair or replace an old toilet?",
        answer:
          "If the porcelain is in good condition and only internal valves or seals have failed, repair is often cost-effective. If the toilet frequently clogs, has cracked porcelain, or is an inefficient older high-flow model, replacement may be preferable.",
      },
    ],
  },
  "faucet-repair": {
    intro:
      "Piperesque helps homeowners find independent plumbing professionals for leaking, dripping, corroded, or malfunctioning kitchen and bathroom faucets.",
    urgencyTitle: "Why Prompt Faucet Repair Matters",
    urgencyText:
      "Even a small drip can waste thousands of gallons of water each year and cause unsightly calcium buildup or mineral staining. Left unchecked, under-sink leaks can cause extensive cabinetry and drywall damage.",
    problemsTitle: "Common Faucet and Fixture Problems",
    problems: [
      "Persistent dripping from the spout when turned off",
      "Leaks around the faucet base or handle when in use",
      "Under-sink moisture or dripping from supply lines and shutoff valves",
      "Low water pressure restricted to one specific faucet",
      "Squeaking, sticking, or loose faucet handles",
      "Corrosion, mineral buildup, or spraying aerators",
    ],
    processTitle: "Faucet Inspection and Repair Steps",
    process: [
      {
        title: "Inspect faucet and connections",
        description: "Examine cartridges, O-rings, supply lines, and shutoff valves for leaks or wear.",
      },
      {
        title: "Disassemble fixture",
        description: "Remove handles and valve cartridge to check for internal wear, debris, or damaged seals.",
      },
      {
        title: "Replace worn components",
        description: "Install matching OEM cartridges, washers, seals, or supply lines.",
      },
      {
        title: "Reassemble and verify",
        description: "Restore water pressure, check for leaks under pressure, and confirm smooth operation.",
      },
    ],
    localTitle: "Houston Area Faucet & Fixture Services",
    localText:
      "Hard water minerals present in parts of the Houston water supply can contribute to premature cartridge wear and limescale buildup. Independent plumbing professionals can service popular brands and replace failing fixtures.",
    costTitle: "Faucet Repair & Replacement Costs",
    costText:
      "Repairing a faucet typically involves replacement cartridges, O-rings, and labor. If the fixture is heavily corroded, replacing the faucet assembly may offer better long-term reliability.",
    costFactors: [
      "Fixture type (single handle, widespread, pull-down, wall-mount)",
      "Brand and availability of replacement cartridges",
      "Extent of corrosion or access difficulty under the sink",
      "Condition of underlying angle stops and supply lines",
    ],
    faqs: [
      {
        question: "Can a dripping faucet cause damage?",
        answer:
          "A spout drip generally causes water waste and staining in the sink basin. However, leaks beneath the faucet deck or under the sink can soak cabinets, ruin flooring, and encourage hidden mold growth.",
      },
      {
        question: "Why is water leaking under my kitchen sink?",
        answer:
          "Under-sink leaks commonly stem from worn supply lines, leaking shutoff valves, loose drain slip joints, or water seeping down through the faucet base seal.",
      },
      {
        question: "Should I replace the faucet or repair it?",
        answer:
          "If the fixture is relatively new and high quality, replacing cartridges or O-rings is usually straightforward. If the finish is pitted or internal components are frozen with corrosion, full replacement is often recommended.",
      },
    ],
  },
  "commercial-plumbing": {
    intro:
      "Piperesque connects Houston business owners, facility managers, and commercial property owners with independent commercial plumbing contractors for reliable maintenance and urgent repairs.",
    urgencyTitle: "Keeping Business Operations Running Smoothly",
    urgencyText:
      "Plumbing failures in commercial properties can halt business operations, create health code violations, and damage inventory. Reliable commercial plumbing service resolves issues quickly with minimal customer disruption.",
    problemsTitle: "Common Commercial Plumbing Challenges",
    problems: [
      "Restroom fixture failures and high-volume toilet/urinal clogs",
      "Commercial kitchen grease trap backups and drain blockages",
      "Commercial water heater and boiler malfunctions",
      "Backflow preventer testing, maintenance, and certification",
      "Water line leaks affecting tenant spaces and common areas",
      "Sewer main line backups disrupting business operations",
    ],
    processTitle: "Commercial Plumbing Service Workflow",
    process: [
      {
        title: "Rapid assessment",
        description: "Inspect commercial plumbing systems to evaluate the problem and operational impacts.",
      },
      {
        title: "Clear proposal",
        description: "Provide commercial-grade repair recommendations and coordinate scheduling to minimize downtime.",
      },
      {
        title: "Code-compliant execution",
        description: "Perform repairs meeting commercial building codes, municipal standards, and OSHA safety guidelines.",
      },
      {
        title: "Verification and sign-off",
        description: "Test system under load and provide documentation for maintenance records.",
      },
    ],
    localTitle: "Commercial Plumbing Across the Greater Houston Metro",
    localText:
      "From retail storefronts along Westheimer to commercial offices and industrial facilities across Harris and Fort Bend counties, commercial plumbing demands robust materials and prompt response times.",
    costTitle: "Commercial Plumbing Pricing Overview",
    costText:
      "Commercial plumbing costs reflect system scale, specialized commercial components, after-hours requirements, and adherence to municipal commercial plumbing codes.",
    costFactors: [
      "Commercial system scale and pipe diameters",
      "Specialized fixtures (flushometers, grease interceptors, commercial boilers)",
      "Scheduling requirements (after-hours or weekend service to avoid disruption)",
      "Permitting, code compliance, and backflow testing needs",
    ],
    faqs: [
      {
        question: "What types of commercial properties are served?",
        answer:
          "Independent commercial plumbing contractors service office buildings, retail centers, restaurants, multi-family properties, warehouses, and medical clinics.",
      },
      {
        question: "Do commercial plumbers handle backflow testing?",
        answer:
          "Yes. Certified commercial plumbers perform annual backflow prevention assembly testing and submit compliance reports to local water authorities.",
      },
      {
        question: "How does commercial plumbing differ from residential?",
        answer:
          "Commercial plumbing involves higher water volumes, larger pipe dimensions, strict code requirements, specialized fixtures like commercial flush valves, and stringent health regulations.",
      },
    ],
  },
  "residential-plumbing": {
    intro:
      "Piperesque connects Greater Houston homeowners with independent, licensed residential plumbing contractors for comprehensive repairs, upgrades, fixture installations, and maintenance.",
    urgencyTitle: "Complete Residential Plumbing Care",
    urgencyText:
      "From minor fixture updates to whole-home plumbing evaluations, keeping your residential plumbing in good repair protects your home investment and ensures dependable daily comfort.",
    problemsTitle: "Common Home Plumbing Needs in Houston",
    problems: [
      "Whole-home water pressure fluctuations or sudden drops",
      "Noisy pipes, water hammer vibrations, or expansion sounds",
      "Aging supply lines needing evaluation or partial repiping",
      "Appliance hookups for dishwashers, ice makers, and washing machines",
      "Outdoor hose bibb leaks and freeze damage repairs",
      "Water filtration and water softener system installations",
    ],
    processTitle: "Residential Plumbing Consultation & Repair",
    process: [
      {
        title: "Home plumbing evaluation",
        description: "Assess the affected plumbing fixtures, piping, and water pressure levels.",
      },
      {
        title: "Transparent explanation",
        description: "Review findings and discuss practical repair or maintenance options suited to your home.",
      },
      {
        title: "Quality workmanship",
        description: "Complete repairs using professional-grade tools and industry-approved plumbing materials.",
      },
      {
        title: "Clean-up and testing",
        description: "Clean the work area and thoroughly test water flow and drainage.",
      },
    ],
    localTitle: "Residential Plumbing Across Houston Neighborhoods",
    localText:
      "Whether you live in an established neighborhood with mature landscaping and cast iron pipes or a newer suburban build with modern PEX plumbing, residential plumbing contractors understand local regional requirements.",
    costTitle: "Residential Plumbing Cost Considerations",
    costText:
      "Residential plumbing pricing varies based on the nature of the task, required materials, diagnostic time, and the complexity of accessing plumbing lines in walls, attics, or foundations.",
    costFactors: [
      "Type of plumbing service (repair, maintenance, new fixture install)",
      "Parts and materials (fittings, valves, piping, fixtures)",
      "Accessibility of pipes in crawl spaces, attics, or behind walls",
      "Scope of work and estimated labor time",
    ],
    faqs: [
      {
        question: "How often should a home plumbing system be inspected?",
        answer:
          "Having a professional plumbing inspection every 1 to 2 years can catch minor leaks, corrosion, water heater sediment, and drain restrictions before they develop into major emergencies.",
      },
      {
        question: "What should I do if my home water pressure suddenly drops?",
        answer:
          "Check multiple faucets to see if the issue is isolated or whole-home. If whole-home, check the main shutoff valve and pressure reducing valve (PRV), then contact a plumber to diagnose possible main line leaks.",
      },
      {
        question: "Does Piperesque directly employ the plumbers?",
        answer:
          "No. Piperesque is an informational directory and referral service connecting Houston homeowners with independent, locally operating third-party plumbing professionals.",
      },
    ],
  },

  "expansion-tank-repair": {
    intro:
      "Water dripping from your attic water heater relief valve, banging pipes, or sudden pressure surges in Houston? A waterlogged thermal expansion tank puts excess stress on your water heater and supply valves—call (877) 587-3986 or request same-day service below to connect with licensed local technicians.",
    urgencyTitle: "Why Thermal Expansion Tank Repair Matters in Houston",
    urgencyText:
      "When municipal backflow preventers or pressure-reducing valves create a closed plumbing system, heating water expands with nowhere to go unless a properly pressurized expansion tank absorbs the surge. Ignoring a failed internal bladder can trigger chronic T&P relief valve leaks, supply-line wear, and premature water heater tank failure.",
    problemsTitle: "Common Signs of a Failed Expansion Tank",
    problems: [
      "Water dripping steadily from the water heater T&P relief valve discharge line",
      "Loud banging or water-hammer noises when faucets or appliance valves close",
      "Sudden high water pressure spikes when hot-water taps are first opened",
      "Expansion tank feels heavy or sounds dull and solid from top to bottom",
      "Rust, moisture, or weeping fittings around the tank threaded connection",
      "Water pooling in an attic or garage water heater drain pan",
    ],
    processTitle: "Thermal Expansion Tank Inspection & Replacement Process",
    process: [
      {
        title: "Measure static water pressure",
        description:
          "A licensed local technician checks incoming municipal static water pressure and verifies whether your PRV is functioning within safe limits.",
      },
      {
        title: "Test tank bladder & air charge",
        description:
          "The technician tests the Schrader air valve for water intrusion and confirms whether the internal diaphragm has ruptured.",
      },
      {
        title: "Pre-charge & install replacement tank",
        description:
          "A code-compliant thermal expansion tank is matched to your home static pressure and securely supported above the cold-water inlet.",
      },
      {
        title: "Verify relief valve & leak-free operation",
        description:
          "The system is heated through a full thermal cycle to confirm stable pressure and a dry T&P relief valve.",
      },
    ],
    localTitle: "Expansion Tank Service Across Houston, TX",
    localText:
      "Houston MUDs and closed city water loops frequently operate at elevated static pressures, making thermal expansion tanks essential for protecting attic gas and electric water heaters. Independent local technicians carry standard 2-gallon and 4.5-gallon potable expansion tanks for same-day service.",
    costTitle: "Expansion Tank Repair Cost Considerations",
    costText:
      "Pricing varies based on tank capacity, attic versus garage accessibility, whether a PRV or T&P relief valve also requires replacement, and mounting hardware needed to meet local Texas plumbing code.",
    costFactors: [
      "Expansion tank gallon size matched to water heater capacity",
      "Attic, closet, or garage installation accessibility",
      "Condition of the pressure-reducing valve (PRV) and shutoff valve",
      "Whether a worn T&P relief valve must be replaced simultaneously",
    ],
    faqs: [
      {
        question: "Can a waterlogged thermal expansion tank be repaired or must it be replaced?",
        answer:
          "If the internal rubber bladder has ruptured and water exits the air valve, the expansion tank must be replaced and pre-charged to match your home static water pressure. Call (877) 587-3986 for same-day service.",
      },
      {
        question: "Why is my water heater relief valve leaking in Houston?",
        answer:
          "A dripping T&P relief valve often points to a failed thermal expansion tank or excessive household water pressure above 80 PSI. Licensed local technicians test both components before replacing parts.",
      },
    ],
  },

  "polybutylene-pipe-replacement": {
    intro:
      "Have gray plastic polybutylene water lines installed in a 1978–1995 Houston home, or dealing with sudden pinhole leaks behind walls or ceilings? Call (877) 587-3986 or request same-day service below to connect with licensed local technicians for whole-home PEX-A or copper repiping.",
    urgencyTitle: "Why Polybutylene Pipes Fail in Houston Homes",
    urgencyText:
      "Polybutylene supply piping reacts chemically with chlorine and chloramines in municipal water supplies, causing pipes to flake and turn brittle from the inside out even when the exterior looks intact. Proactive whole-home repiping prevents sudden ceiling bursts and helps satisfy Texas home-insurance underwriting requirements.",
    problemsTitle: "Warning Signs of Polybutylene Pipe Degradation",
    problems: [
      "Flexible dull-gray plastic water supply lines stamped PB2110 near valves or water heaters",
      "Recurring pinhole leaks in attic risers, laundry walls, or bathroom manifolds",
      "Corroded acetal plastic fittings or weeping crimp rings at joints",
      "Unexplained damp drywall spots, ceiling rings, or sudden water bill jumps",
      "Home inspection or insurance notice flagging polybutylene water piping",
      "Reduced water pressure or discolored water after valve shutoffs",
    ],
    processTitle: "Whole-Home Polybutylene Repiping Process",
    process: [
      {
        title: "Verify pipe layout & fixture count",
        description:
          "A licensed local plumber maps all hot and cold branch lines, attic runs, main shutoff valves, and exterior hose bibbs.",
      },
      {
        title: "Plan minimal-impact PEX-A or copper routing",
        description:
          "Technicians outline a clean repipe route designed to limit drywall openings while upgrading shutoffs and supply risers.",
      },
      {
        title: "Install new supply lines & quarter-turn valves",
        description:
          "Old gray polybutylene runs are bypassed and replaced with freeze-resilient Type A PEX or Type L copper lines and new angle stops.",
      },
      {
        title: "Pressure-test & restore service",
        description:
          "Every connection is pressure-tested, flushed, and verified at all fixtures for full flow and code compliance.",
      },
    ],
    localTitle: "Polybutylene Pipe Replacement in Houston, TX",
    localText:
      "Thousands of late-1970s through mid-1990s homes across Greater Houston were originally plumbed with polybutylene water lines. Independent local repiping specialists help homeowners transition cleanly to modern PEX-A manifolds or copper piping built for Gulf Coast water chemistry and winter freezes.",
    costTitle: "Polybutylene Repiping Cost Considerations",
    costText:
      "Repiping cost depends on home square footage, number of bathrooms and stories, choice of PEX-A versus copper piping, attic access, and required City of Houston plumbing permits.",
    costFactors: [
      "Total fixture count and one-story vs. two-story layout",
      "Piping material selection (Type A PEX vs. Type L copper)",
      "Main service line replacement from meter to house if polybutylene",
      "Permit coordination and drywall patch scope",
    ],
    faqs: [
      {
        question: "How long does polybutylene pipe replacement take in a Houston home?",
        answer:
          "Most single-family whole-home PEX repipes are completed within 1 to 3 days depending on home size and fixture count, with water typically restored each evening. Call (877) 587-3986 to discuss scheduling with licensed local technicians.",
      },
      {
        question: "Should I replace all polybutylene pipes or just the leaking section?",
        answer:
          "Spot repairs on oxidized polybutylene frequently lead to secondary leaks nearby because the entire piping network ages together. Licensed local plumbers can inspect your lines and explain full-repipe options.",
      },
    ],
  },

  "hydro-jetting": {
    intro:
      "Dealing with recurring kitchen drain clogs, heavy grease buildup, or tree roots slowing down your Houston main sewer line? Call (877) 587-3986 or request same-day service below to connect with licensed local technicians for camera-verified residential hydro-jetting.",
    urgencyTitle: "When Residential Hydro-Jetting Is the Right Solution",
    urgencyText:
      "Standard cable snaking punches a small opening through soft clogs while leaving hardened grease, soap sludge, and scale stuck to pipe walls. High-pressure hydro-jetting uses specialized multi-directional water jets to scour the full inner diameter of sewer and drain lines cleanly without harsh chemical openers.",
    problemsTitle: "Blockages Cleared by Professional Hydro-Jetting",
    problems: [
      "Thick kitchen grease and food-oil buildup coating branch and main drains",
      "Recurring slow drains that return within weeks of cable snaking",
      "Fine tree-root intrusion entering buried Houston sewer lateral joints",
      "Mineral scale and soap-scum accumulation in aging cast-iron lines",
      "Sluggish commercial or multi-bathroom main sewer cleanouts",
      "Persistent drain odors caused by organic sludge lining pipe walls",
    ],
    processTitle: "Camera-Verified Hydro-Jetting Process",
    process: [
      {
        title: "Locate cleanout & run camera inspection",
        description:
          "A licensed local technician inspects the drain or sewer line via video camera first to verify structural integrity and pinpoint blockages.",
      },
      {
        title: "Select safe nozzle & PSI calibration",
        description:
          "Jetting pressure and rotating scouring nozzles are matched to your pipe diameter and material (PVC, cast iron, or clay).",
      },
      {
        title: "Scour full pipe circumference",
        description:
          "Forward and rear-facing water streams break up hardened grease, scale, and root fibers while flushing debris down to the city main.",
      },
      {
        title: "Post-jetting flow verification",
        description:
          "A follow-up camera check confirms clear pipe walls and unobstructed drainage throughout the home.",
      },
    ],
    localTitle: "Residential Hydro-Jetting in Houston, TX",
    localText:
      "Across Houston neighborhoods with mature oak trees and long horizontal sewer runs over clay soil, hydro-jetting restores full flow capacity and helps prevent sudden weekend sewer backups. Independent local technicians evaluate every line with a camera before jetting.",
    costTitle: "Hydro-Jetting Cost Considerations",
    costText:
      "Hydro-jetting pricing depends on cleanout accessibility, total line length, blockage density (grease versus dense tree roots), and whether a pre- and post-cleaning sewer camera inspection is included.",
    costFactors: [
      "Presence of an accessible ground-level sewer cleanout",
      "Length of main sewer or kitchen lateral being scoured",
      "Severity of grease, scale, or tree-root buildup",
      "Video camera inspection before and after hydro-jetting",
    ],
    faqs: [
      {
        question: "Is hydro-jetting safe for older Houston cast-iron sewer pipes?",
        answer:
          "Licensed local technicians perform a sewer camera inspection first to check pipe thickness and structural condition, adjusting PSI or recommending spot repair if sections are collapsed. Call (877) 587-3986 for fast local response.",
      },
      {
        question: "How is hydro-jetting different from regular drain snaking?",
        answer:
          "Snaking clears a narrow channel through a blockage, whereas hydro-jetting flushes grease, mineral scale, and sludge off the entire inner pipe wall for longer-lasting drain flow.",
      },
    ],
  },
};

function getFallbackContent(slug: string, serviceTitle: string, cityName: string, stateName: string): ServiceContent {
  return {
    intro: `Piperesque connects homeowners and property owners in ${cityName}, ${stateName} with independent plumbing professionals for ${serviceTitle.toLowerCase()} services.`,
    urgencyTitle: `Professional ${serviceTitle} in ${cityName}`,
    urgencyText: `Timely attention to plumbing issues prevents further property damage, water waste, and costly repairs. Connect with qualified local contractors experienced in ${serviceTitle.toLowerCase()}.`,
    problemsTitle: `Common ${serviceTitle} Issues`,
    problems: [
      `Signs of wear, malfunction, or active leaks requiring inspection`,
      `Loss of expected plumbing performance or efficiency`,
      `Unusual sounds, odors, or drainage sluggishness`,
      `Need for professional component replacement or code-compliant repairs`,
    ],
    processTitle: `${serviceTitle} Service Process`,
    process: [
      { title: "Initial Assessment", description: `A professional evaluates the plumbing system in your ${cityName} property.` },
      { title: "Diagnosis", description: "The technician identifies the root cause and explains repair or replacement options." },
      { title: "Service Delivery", description: "Repairs are performed using appropriate tools and quality fittings." },
      { title: "Testing & Verification", description: "The system is thoroughly tested under normal pressure to confirm proper operation." },
    ],
    localTitle: `${serviceTitle} in ${cityName}, ${stateName}`,
    localText: `Residential and commercial properties across ${cityName} have diverse plumbing configurations. Local plumbing providers have the right diagnostic equipment and parts to service local homes.`,
    costTitle: `${serviceTitle} Cost in ${cityName}`,
    costText: `Costs depend on problem severity, parts required, accessibility, and labor time. Contact a local provider for an accurate quote.`,
    costFactors: [
      "Extent of required repair or replacement",
      "Cost of replacement parts, pipes, or fixtures",
      "Accessibility of the plumbing installation",
      "Standard vs. emergency or after-hours service",
    ],
    faqs: [
      {
        question: `How do I schedule ${serviceTitle.toLowerCase()} in ${cityName}?`,
        answer: `Call Piperesque at (877) 587-3986 to be connected with an independent plumbing professional servicing ${cityName}.`,
      },
      {
        question: `How quickly can a plumber arrive in ${cityName}?`,
        answer: `Response times depend on independent provider availability, call volume, and location within ${cityName}.`,
      },
      {
        question: `Does Piperesque perform the plumbing repairs?`,
        answer: `No. Piperesque is an informational directory and referral service connecting homeowners with independent third-party plumbing professionals.`,
      },
    ],
  };
}

function replaceHoustonWithCity(text: string, cityName: string, stateName: string): string {
  const normalizedBrand = text.replace(/Piperesque/g, "PipeResque");
  if (cityName === "Houston") {
    return normalizedBrand;
  }
  return normalizedBrand
    .replace(/Greater Houston/g, `${cityName} and Greater Houston`)
    .replace(/Houston,\s*TX/g, `${cityName}, ${stateName}`)
    .replace(/\bHouston\b/g, cityName);
}

function localizeServiceContent(
  raw: ServiceContent,
  cityName: string,
  stateName: string
): ServiceContent {
  return {
    intro: replaceHoustonWithCity(raw.intro, cityName, stateName),
    urgencyTitle: replaceHoustonWithCity(raw.urgencyTitle, cityName, stateName),
    urgencyText: replaceHoustonWithCity(raw.urgencyText, cityName, stateName),
    problemsTitle: replaceHoustonWithCity(raw.problemsTitle, cityName, stateName),
    problems: raw.problems.map((p) => replaceHoustonWithCity(p, cityName, stateName)),
    processTitle: replaceHoustonWithCity(raw.processTitle, cityName, stateName),
    process: raw.process.map((step) => ({
      title: replaceHoustonWithCity(step.title, cityName, stateName),
      description: replaceHoustonWithCity(step.description, cityName, stateName),
    })),
    localTitle: replaceHoustonWithCity(raw.localTitle, cityName, stateName),
    localText: replaceHoustonWithCity(raw.localText, cityName, stateName),
    costTitle: replaceHoustonWithCity(raw.costTitle, cityName, stateName),
    costText: replaceHoustonWithCity(raw.costText, cityName, stateName),
    costFactors: raw.costFactors.map((f) => replaceHoustonWithCity(f, cityName, stateName)),
    faqs: raw.faqs.map((faq) => ({
      question: replaceHoustonWithCity(faq.question, cityName, stateName),
      answer: replaceHoustonWithCity(faq.answer, cityName, stateName),
    })),
  };
}

function getLocalizedSection(
  serviceSlug: string,
  cityName: string,
  stateName: string,
  citySlug: string,
  defaultTitle: string,
  defaultText: string
): { title: string; paragraphs: string[] } {
  const locData = locationContent[citySlug];

  if (citySlug === "houston") {
    if (serviceSlug === "sewer-line-repair") {
      return {
        title: "Houston Soil Movement, Beaumont Clay & Sewer Line Integrity",
        paragraphs: [
          "In Houston, underground sewer lines endure immense mechanical stress from the region's infamous Beaumont Formation gumbo clay. This expansive soil expands dramatically during humid, rainy seasons and contracts during severe Texas summer droughts, creating ground fissures and foundation shifts that crack aging cast iron lines (common in pre-1975 homes across The Heights, Montrose, Oak Forest, and Meyerland) or snap PVC joints.",
          "Replacing or rehabilitating an underground sewer lateral in the City of Houston requires adherence to City of Houston Code of Ordinances Chapter 26 plumbing regulations and utility line clearances. Licensed independent plumbing contractors utilize non-destructive closed-circuit video inspections to map the exact breach, determine whether trenchless pipe relining or excavation is appropriate, and secure required municipal permits.",
        ],
      };
    }
    if (serviceSlug === "emergency-plumbing") {
      return {
        title: "Houston Freeze Guidelines, Rapid Surges & Emergency Water Shutoffs",
        paragraphs: [
          "Plumbing emergencies in the Greater Houston area are frequently triggered by coastal Gulf weather extremes. Hard winter freezes—such as Arctic cold snaps that drop temperatures below freezing for consecutive hours—can rapidly rupture uninsulated copper lines in vented attics, exterior hose bibbs, and above-ground backflow preventers.",
          "When an emergency leak strikes, shutting off water immediately at your private home shutoff valve or municipal curb stop meter box in the front right-of-way prevents thousands of dollars in drywall, hardwood, and foundation flooding. PipeResque connects you with independent local plumbing professionals who handle active water shutoffs, emergency pipe clamping, and water line restoration directly.",
        ],
      };
    }
    if (serviceSlug === "leak-detection") {
      return {
        title: "Concrete Slab Foundation Leaks in Greater Houston Soils",
        paragraphs: [
          "The vast majority of residential homes in Houston are built on monolithic slab-on-grade concrete foundations. Over decades, constant soil subsidence and hydraulic shifting from expansive clay exert severe pressure against hot and cold copper lines embedded directly beneath or within the slab, causing microscopic friction pinhole leaks.",
          "Because slab leaks stay concealed underneath structural concrete, common early warning signs include inexplicable warm spots on tiled or wood floors, sudden unexplained drops in water pressure, and astronomical spikes on City of Houston water bills. Independent leak detection contractors use non-invasive acoustic amplification microphones, line-pressure decay tests, and thermal imaging to pinpoint sub-slab leaks without destructive concrete trenching.",
        ],
      };
    }
    if (serviceSlug === "water-heater-repair") {
      return {
        title: "City of Houston Water Heater Codes, Mineral Hardness & Attic Installations",
        paragraphs: [
          "Houston water heating systems face unique operating conditions. Many Houston single-family homes house traditional tank water heaters inside unconditioned attics, where summer temperatures regularly exceed 130°F, accelerating tank expansion stresses. Additionally, municipal surface water from Lake Houston and the Trinity River carries dissolved minerals that settle as calcium carbonate sediment at the base of water tanks, causing loud rumbling and premature element burnout.",
          "Under City of Houston plumbing codes and Texas safety mandates, water heater replacements require thermal expansion tanks on closed-loop systems, properly pitched temperature and pressure relief (TPR) discharge lines routed to the exterior, sediment traps on gas lines, and code-compliant drain pans with independent drain lines to prevent ceiling collapses.",
        ],
      };
    }
    if (serviceSlug === "drain-cleaning") {
      return {
        title: "Houston Subtropical Drainage, Tree Roots & Heavy Stoppages",
        paragraphs: [
          "Houston's flat coastal elevation and torrential subtropical downpours frequently create backpressure on neighborhood lateral drainage systems. Common kitchen drain stoppages from grease coagulation combine with invasive roots from Southern live oaks, crepe myrtles, and pine trees that penetrate clay and cast iron pipe joints seeking moisture.",
          "Rather than using harsh store-bought caustic chemicals that eat away at aging metal pipes, independent Houston drain cleaning specialists utilize professional motorized mechanical rooter augers and high-pressure water hydro-jetting machines (3,000–4,000 PSI) through cleanouts to thoroughly blast away roots, solidified grease, and heavy sludge without damaging lateral pipes.",
        ],
      };
    }
  }

  if (citySlug === "spring" && serviceSlug === "drain-cleaning") {
    return {
      title: "Spring, TX Pine-Root Intrusion, Aging Drain Pipes & Hydro-Jetting Diagnostics (77373–77389)",
      paragraphs: [
        "Across Spring neighborhoods including Old Town Spring, Klein, Springwoods, Gleannloch Farms, and Imperial Oaks (ZIP codes 77373, 77379, 77386, 77388, and 77389), mature pine and oak root systems combined with North Harris and Montgomery County clay soils routinely shift underground drain pipes and infiltrate cast-iron or PVC joints.",
        "When a kitchen line clogs repeatedly, a downstairs shower backs up during laundry cycles, or an exterior cleanout overflows, independent local Spring drain technicians inspect the line with a fiber-optic sewer camera first—confirming whether motorized augering, high-pressure hydro-jetting, or targeted drain pipe repair will stop the backup permanently.",
      ],
    };
  }

  if (citySlug === "cypress" && (serviceSlug === "sewer-line-repair" || serviceSlug === "drain-cleaning")) {
    return {
      title: "Sewer Stoppages, Shifting Clay Soil & MUD Cleanouts in Cypress, TX",
      paragraphs: [
        "Homeowners across Cypress (ZIP codes 77410, 77429, and 77433) frequently experience sudden main sewer stoppages caused by expansive Northwest Harris County clay shifting beneath rear-yard PVC sewer laterals, grease accumulation, and tree-root intrusion along established subdivisions such as Fairfield, Bridgeland, Towne Lake, and Coles Crossing.",
        "When multiple downstairs drains slow down, toilets gurgle, or wastewater backs up through a backyard cleanout or shower drain, stop running water-using appliances immediately and skip harsh chemical drain cleaners. Independent Cypress plumbing contractors use ground-level cleanout access, sewer camera inspections, and high-pressure hydro-jetting to pinpoint whether a stoppage can be cleared or requires localized pipe repair.",
      ],
    };
  }

  const localizedTitle = replaceHoustonWithCity(defaultTitle, cityName, stateName);
  const localizedText = replaceHoustonWithCity(defaultText, cityName, stateName);
  const paragraphs = [localizedText];

  if (locData) {
    paragraphs.push(
      `Local Infrastructure in ${cityName} (${locData.county} — ZIP Codes ${locData.zipSample}): ${locData.localSoilAndWater}`
    );
    paragraphs.push(
      `Regional Housing & Pipe Profile: ${locData.housingProfile}`
    );
  }

  return {
    title: localizedTitle,
    paragraphs,
  };
}

export default async function LocationServicePage({ params }: Props) {
  const { location, service } = await params;

  const city = locations.find((item) => item.slug === location);
  const plumbing = services.find((item) => item.slug === service);

  if (!city || !plumbing || !supportedServices.includes(service)) {
    notFound();
  }

  const rawContent =
    serviceContent[plumbing.slug] ||
    getFallbackContent(plumbing.slug, plumbing.shortTitle, city.city, city.stateCode);
  const content = localizeServiceContent(rawContent, city.city, city.stateCode);

  const cityName = city.city;
  const stateName = city.stateCode;
  const serviceName = plumbing.shortTitle;

  const localSectionData = getLocalizedSection(
    plumbing.slug,
    cityName,
    stateName,
    city.slug,
    content.localTitle,
    content.localText
  );

  const localizedCostTitle = content.costTitle;
  const localizedCostText = content.costText;

  const isSpringDrainCleaning =
    city.slug === "spring" && plumbing.slug === "drain-cleaning";
  const pagePath = `/location/${city.slug}/${plumbing.slug}`;
  const canonical = `${baseUrl}${pagePath}`;

  const springDrainFaqs: FAQItem[] = [
    {
      question: "When does a clogged drain in Spring, TX need drain pipe repair instead of snaking?",
      answer:
        "If the same tub, kitchen sink, or toilet clogs again within weeks—or if multiple fixtures back up together across Spring (77373–77389)—tree roots, offset PVC joints, or corroded cast-iron drain piping may be catching debris. An independent Spring plumber can run a camera through your cleanout to confirm whether hydro-jetting or targeted drain pipe repair is required.",
    },
    {
      question: "What should I do before a drain cleaning plumber arrives in Spring, TX?",
      answer:
        "Pause washing machines, dishwashers, and showers immediately so wastewater cannot overflow into ground-floor tubs, avoid pouring caustic chemical drain cleaners into standing water, and clear access around your backyard or side-yard sewer cleanout cap. Call (877) 587-3986 to connect 24/7 with an independent local drain specialist.",
    },
    {
      question: "Does PipeResque send its own trucks or connect me with local Spring plumbers?",
      answer:
        "PipeResque is a transparent 24/7 referral line connecting Spring, TX homeowners directly with independent local plumbing professionals. The independent contractor handles all on-site diagnostics, upfront quotes, repairs, and warranties directly.",
    },
  ];

  const activeFaqs = isSpringDrainCleaning ? springDrainFaqs : content.faqs;
  const resolvedFaqs = mergeCompliantFaqs(activeFaqs, pagePath);

  const middleBreadcrumb =
    city.slug === "spring"
      ? { name: "Service Areas", url: `${baseUrl}/service-areas` }
      : { name: cityName, url: `${baseUrl}/service-areas/${city.slug}` };

  const breadcrumbItems = [
    {
      name: "Home",
      url: baseUrl,
    },
    middleBreadcrumb,
    {
      name: isSpringDrainCleaning ? "Spring Drain Cleaning & Pipe Repair" : serviceName,
      url: canonical,
    },
  ];

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${serviceName} Referral in ${cityName}, ${stateName}`,
    serviceType: serviceName,
    description: content.intro,
    url: canonical,
    areaServed: {
      "@type": "City",
      name: cityName,
      addressRegion: stateName,
      addressCountry: "US",
    },
    broker: {
      "@type": "Organization",
      name: siteConfig.company,
      url: baseUrl,
    },
    provider: {
      "@type": "Organization",
      name: `Independent Local Plumbing Contractors Serving ${cityName}, ${stateName} (via PipeResque)`,
    },
  };

  const relatedBlogs = relatedBlogsByService[plumbing.slug] ?? [];

  return (
    <>
      <Navbar />

      <main>
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8"
        >
          <ol className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <li>
              <Link
                href="/"
                className="transition-colors hover:text-gray-900"
              >
                Home
              </Link>
            </li>

            <li aria-hidden="true">/</li>

            <li>
              <Link
                href={city.slug === "spring" ? "/service-areas" : `/service-areas/${city.slug}`}
                className="transition-colors hover:text-gray-900"
              >
                {city.slug === "spring" ? "Service Areas" : cityName}
              </Link>
            </li>

            <li aria-hidden="true">/</li>

            <li
              aria-current="page"
              className="font-medium text-gray-900"
            >
              {isSpringDrainCleaning ? "Spring Drain Cleaning & Pipe Repair" : serviceName}
            </li>
          </ol>
        </nav>

        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:px-8 lg:pt-16">
          <div className="max-w-4xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-600">
              {isSpringDrainCleaning
                ? "Spring, TX • ZIP 77373, 77379, 77386, 77388, 77389"
                : `${cityName}, ${stateName}`}
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
              {isSpringDrainCleaning
                ? "Clogged Drain Cleaning & Drain Pipe Repair in Spring, TX"
                : `${serviceName} in ${cityName}, ${stateName}`}
            </h1>

            <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-700">
              {isSpringDrainCleaning
                ? "Dealing with a backed-up tub, slow kitchen sink, gurgling toilets, or broken underground drain pipe in Spring, TX (77373–77389)? Pause water-using appliances immediately and skip harsh chemical openers, then call (877) 587-3986 to connect 24/7 with an independent local Spring drain specialist equipped for snaking, hydro-jetting, camera scopes, and drain pipe repair."
                : content.intro}
            </p>

            <p className="mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-slate-900">
              <span>24/7 Emergency Dispatch</span>
              <span aria-hidden="true">•</span>
              <span>Fast Local Response</span>
              <span aria-hidden="true">•</span>
              <span>Independent Local Technicians Serving {cityName}, {stateName}</span>
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href="tel:+18775873986"
                data-event="phone_click_service"
                aria-label={`Call PipeResque for ${serviceName} at (877) 587-3986`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-7 py-3.5 text-base font-black text-slate-950 transition hover:bg-amber-400 shadow-md shadow-amber-500/20 active:scale-95"
              >
                Call (877) 587-3986
              </a>

              <Link
                href="#request-referral"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-6 py-3 text-base font-semibold text-gray-900 transition hover:bg-gray-50"
              >
                Request Callback
              </Link>
            </div>

            {isSpringDrainCleaning && (
              <div className="max-w-3xl">
                <EmergencyTriageBox
                  areaLabel="Spring, TX (77373–77389)"
                  stepOneTitle="Step 1: Stop Running Fixtures & Skip Chemical Openers"
                  stepOneDetail="Pause dishwashers, washing machines, and showers so standing wastewater cannot overflow downstairs tubs. Caustic drain chemicals can trap heat in PVC or corrode older Spring cast-iron drain pipes."
                  stepTwoDetail="Call (877) 587-3986 to connect 24/7 with an independent local Spring drain technician for cable clearing, hydro-jetting, camera inspection, or broken drain pipe repair."
                  phoneEvent="phone_click_spring_drain_triage"
                />
              </div>
            )}

            <p className="mt-4 text-sm text-gray-500">
              Independent plumbing providers • Availability varies by
              location and provider
            </p>
          </div>
        </section>



        {/* Main Content */}

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">

          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">

            <article className="min-w-0">

              {/* Introduction */}

              <section className="mb-12">

                <h2 className="text-3xl font-bold tracking-tight text-gray-950">

                  {content.urgencyTitle}

                </h2>



                <p className="mt-5 text-lg leading-8 text-gray-700">

                  {content.urgencyText}

                </p>

              </section>



              {/* Common Problems */}

              <section className="mb-12">

                <h2 className="text-3xl font-bold tracking-tight text-gray-950">

                  {content.problemsTitle}

                </h2>



                <ul className="mt-6 space-y-4">

                  {content.problems.map((problem) => (

                    <li

                      key={problem}

                      className="flex items-start gap-3 text-gray-700"

                    >

                      <span

                        aria-hidden="true"

                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gray-900"

                      />



                      <span className="leading-7">{problem}</span>

                    </li>

                  ))}

                </ul>

              </section>



              {/* Process */}

              <section className="mb-12">

                <h2 className="text-3xl font-bold tracking-tight text-gray-950">

                  {content.processTitle}

                </h2>



                <div className="mt-8 space-y-8">

                  {content.process.map((step, index) => (

                    <div

                      key={step.title}

                      className="flex gap-5"

                    >

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-900">

                        {index + 1}

                      </div>



                      <div>

                        <h3 className="text-xl font-semibold text-gray-950">

                          {step.title}

                        </h3>



                        <p className="mt-2 leading-7 text-gray-700">

                          {step.description}

                        </p>

                      </div>

                    </div>

                  ))}

                </div>

              </section>



              {/* Local Information */}

              <section className="mb-12">

                <h2 className="text-3xl font-bold tracking-tight text-gray-950">

                  {localSectionData.title}

                </h2>



                <div className="mt-5 space-y-4">

                  {localSectionData.paragraphs.map((paragraph, idx) => (

                    <p key={idx} className="leading-8 text-gray-700">

                      {paragraph}

                    </p>

                  ))}

                </div>

              </section>



              {/* Cost */}

              <section className="mb-12">

                <h2 className="text-3xl font-bold tracking-tight text-gray-950">

                  {localizedCostTitle}

                </h2>



                <p className="mt-5 leading-8 text-gray-700">

                  {localizedCostText}

                </p>



                <h3 className="mt-8 text-xl font-semibold text-gray-950">

                  Factors That Can Affect Cost

                </h3>



                <ul className="mt-5 space-y-3">

                  {content.costFactors.map((factor) => (

                    <li

                      key={factor}

                      className="flex items-start gap-3 text-gray-700"

                    >

                      <span

                        aria-hidden="true"

                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gray-900"

                      />



                      <span className="leading-7">{factor}</span>

                    </li>

                  ))}

                </ul>



                <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-6">
                  <p className="text-sm leading-6 text-gray-600">
                    PipeResque does not guarantee pricing, availability,
                    response time, or workmanship. Any estimate, service
                    terms, scheduling, and final price are determined by
                    the independent plumbing provider.
                  </p>
                </div>
              </section>

              {/* Related Services & Guides */}
              <section className="mb-12">
                <h2 className="text-3xl font-bold tracking-tight text-gray-950">
                  Related Plumbing Services in {cityName}
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[
                    { slug: "emergency-plumbing", name: "Emergency Plumbing" },
                    { slug: "sewer-line-repair", name: "Sewer Line Repair" },
                    { slug: "drain-cleaning", name: "Drain Cleaning" },
                    { slug: "leak-detection", name: "Leak Detection" },
                    { slug: "water-heater-repair", name: "Water Heater Repair" },
                    { slug: "pipe-repair", name: "Pipe Repair" },
                  ]
                    .filter((item) => item.slug !== plumbing.slug)
                    .map((item) => (
                      <Link
                        key={item.slug}
                        href={`/location/${city.slug}/${item.slug}`}
                        className="rounded-xl border border-gray-200 p-5 transition hover:border-gray-400 hover:bg-gray-50"
                      >
                        <span className="font-semibold text-gray-950">
                          {item.name} in {cityName}
                        </span>
                        <span className="mt-1 block text-sm text-gray-600">
                          Learn more about {item.name.toLowerCase()} in {cityName}, {stateName}.
                        </span>
                      </Link>
                    ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/services/${plumbing.slug}`}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-800 transition hover:bg-blue-100"
                  >
                    Overview: {serviceName} in Greater Houston →
                  </Link>
                  {relatedBlogs.map((blog) => (
                    <Link
                      key={blog.href}
                      href={blog.href}
                      className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-gray-400"
                    >
                      {blog.title} →
                    </Link>
                  ))}
                </div>
              </section>

            </article>



            {/* Sidebar */}

            <aside className="lg:sticky lg:top-24 lg:self-start">

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6">

                <h2 className="text-xl font-bold text-gray-950">

                  Need Plumbing Help?

                </h2>



                <p className="mt-3 text-sm leading-6 text-gray-600">

                  Connect with an independent plumbing professional

                  serving your area.

                </p>



                <a
                  href="tel:+18775873986"
                  data-event="phone_click_service"
                  aria-label="Call PipeResque referral line at (877) 587-3986"
                  className="mt-6 block rounded-xl bg-amber-500 px-5 py-3.5 text-center font-black text-slate-950 transition hover:bg-amber-400 shadow-sm active:scale-95"
                >
                  Call (877) 587-3986
                </a>



                <p className="mt-4 text-xs leading-5 text-gray-500">

                  Availability and service terms vary by provider and

                  location.

                </p>

              </div>

            </aside>

          </div>

        </section>

      </main>

      {/* FAQ Section with synchronized FAQPage JSON-LD */}
      <FAQSection
        faqs={activeFaqs}
        pagePath={pagePath}
        title="Frequently Asked Questions"
        subtitle={`Common questions about ${serviceName.toLowerCase()} in ${cityName}, ${stateName}.`}
        includeSchema={!isSpringDrainCleaning}
        schemaUrl={canonical}
        phoneEvent="phone_click_service"
      />



      {/* Inline Plumbing Estimate Embed */}
      <section className="mx-auto max-w-5xl px-4 pt-14 sm:px-6 lg:px-8">
        <LeadSmartEmbedSection
          variant="full-form"
          eyebrow={`${cityName} ${serviceName} Dispatch`}
          heading={`Request Same-Day ${serviceName} in ${cityName}`}
          id="request-referral"
          phoneEvent="phone_click_service"
        />
      </section>

      {/* Final CTA */}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">

        <div className="rounded-2xl bg-gray-950 px-6 py-10 text-center sm:px-10">

          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">

            Need {serviceName.toLowerCase()} in {cityName}?

          </h2>



          <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-300">

            Get connected with an independent plumbing professional

            serving your area.

          </p>



          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">

            <a
              href="tel:+18775873986"
              data-event="phone_click_service"
              aria-label="Call PipeResque referral line at (877) 587-3986"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-8 py-4 font-black text-slate-950 transition hover:bg-amber-400 shadow-lg active:scale-95"
            >
              Call (877) 587-3986
            </a>



            <Link
              href="#request-referral"
              className="inline-flex items-center justify-center rounded-lg border border-gray-700 px-6 py-3 font-semibold text-white transition hover:bg-gray-900"
            >
              Request Callback
            </Link>

          </div>



          <p className="mt-5 text-xs leading-5 text-gray-400">

            Independent plumbing providers. Availability, pricing,

            response time, and service terms vary by provider and

            location.

          </p>

        </div>

      </section>



      {/* Structured Data */}
      {isSpringDrainCleaning ? (
        <PlumbingJsonLd
          pageUrl={canonical}
          serviceName="Spring, TX Drain Pipe Repair & Clogged Drain Cleaning Referral"
          serviceType="Drain Cleaning & Drain Pipe Repair"
          description="Slow drains, backed-up tubs, or broken drain pipes in Spring, TX (77373-77389)? Connect 24/7 with an independent local drain pro. Call (877) 587-3986."
          areaServed={["Spring", "Houston"]}
          breadcrumbs={breadcrumbItems}
          faqs={resolvedFaqs}
        />
      ) : (
        <>
          <JsonLd schema={serviceSchema} />
          <BreadcrumbSchema items={breadcrumbItems} />
        </>
      )}



      {/* Existing CTA / Footer */}

      <CTA />

      <Footer />

    </>

  );

}



export async function generateMetadata({

  params,

}: Props): Promise<Metadata> {

  const { location, service } = await params;



  const city = locations.find((item) => item.slug === location);

  const plumbing = services.find((item) => item.slug === service);



  if (!city || !plumbing || !supportedServices.includes(service)) {
    notFound();
  }

  const shouldIndex =
    city.slug === "houston" || indexableCoreServices.has(plumbing.slug);

  let title = `${plumbing.shortTitle} in ${city.city}, ${city.stateCode}`;
  let description = `Need ${plumbing.shortTitle.toLowerCase()} in ${city.city}, ${city.stateCode}? Call (877) 587-3986 to connect with independent local plumbing professionals via PipeResque.`;

  if (plumbing.slug === "sewer-line-repair") {
    if (city.slug === "cypress") {
      title = "24/7 Sewer Line Repair Cypress, TX | Fast Local Dispatch";
      description =
        "Sewer stoppage or backup in Cypress, TX? Get fast local response, camera checks & same-day service from licensed technicians. Call (877) 587-3986 now.";
    } else if (city.slug === "houston") {
      title = "Houston Sewer Line Repair & Backup Help | 24/7 Dispatch";
      description =
        "Sewer backup, gurgling toilets, or root intrusion in Houston, TX? Fast local response & camera checks from licensed technicians. Call (877) 587-3986.";
    } else {
      title = `24/7 Sewer Line Repair ${city.city}, ${city.stateCode} | Fast Dispatch`;
      description = `Main sewer stoppage or backup in ${city.city}, ${city.stateCode}? Fast local response & same-day service from licensed local technicians. Call (877) 587-3986.`;
    }
  } else if (plumbing.slug === "emergency-plumbing") {
    title =
      city.slug === "houston"
        ? "24/7 Emergency Plumber Houston, TX | Fast Local Response"
        : `24/7 Emergency Plumber ${city.city}, ${city.stateCode} | Call Now`;
    description = `Burst pipe, active leak, or backup in ${city.city}, ${city.stateCode}? Get 24/7 emergency dispatch & same-day service from licensed local technicians. Call (877) 587-3986.`;
  } else if (plumbing.slug === "leak-detection") {
    title = `24/7 Leak Detection ${city.city}, ${city.stateCode} | Fast Local Technicians`;
    description = `Hidden water or slab leak in ${city.city}, ${city.stateCode}? Get fast local response & non-invasive detection from licensed local technicians today. Call (877) 587-3986.`;
  } else if (plumbing.slug === "water-heater-repair") {
    title = `24/7 Water Heater Repair ${city.city}, ${city.stateCode} | Same-Day Service`;
    description = `No hot water or leaking tank in ${city.city}, ${city.stateCode}? Same-day gas, electric & tankless service from licensed local technicians nearby. Call (877) 587-3986 now.`;
  } else if (plumbing.slug === "drain-cleaning") {
    title = `24/7 Drain Cleaning ${city.city}, ${city.stateCode} | Same-Day Local Service`;
    description = `Clogged sink, tub, or main drain in ${city.city}, ${city.stateCode}? Fast local response, snaking & hydro-jetting from licensed local technicians. Call (877) 587-3986 now.`;
  } else if (plumbing.slug === "pipe-repair") {
    title = `24/7 Burst Pipe Repair ${city.city}, ${city.stateCode} | Fast Dispatch`;
    description = `Leaking or burst pipes in ${city.city}, ${city.stateCode}? Fast local response & same-day PEX or copper repair from licensed technicians. Call (877) 587-3986 now.`;
  }

  const pagePath = `/location/${city.slug}/${plumbing.slug}`;
  let canonical = `${baseUrl}${pagePath}`;
  const programmaticMeta = PROGRAMMATIC_PAGE_METADATA[pagePath];
  if (programmaticMeta) {
    title = programmaticMeta.title;
    description = programmaticMeta.description;
  }
  const seoOverride = getPageSeoOverride(pagePath);
  if (seoOverride) {
    title = seoOverride.title;
    description = seoOverride.description;
    if (seoOverride.canonicalUrl) {
      canonical = seoOverride.canonicalUrl;
    }
  }
  const effectiveIndex = seoOverride?.noindex ? false : shouldIndex;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index: effectiveIndex,
      follow: true,
      googleBot: {
        index: effectiveIndex,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: `${title} | PipeResque`,
      description,
      url: canonical,
      siteName: "PipeResque",
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PipeResque`,
      description,
    },
  };

}