import {
  Wrench,
  Droplets,
  Flame,
  ShowerHead,
  Toilet,
  Pipette,
  Building2,
  Home,
  Bath,
  AlertTriangle,
} from "lucide-react";

export interface Service {
  slug: string;
  title: string;
  shortTitle: string;

  seoTitle: string;
  metaDescription: string;
  keywords: string[];

  heroTitle: string;
  heroDescription: string;

  description: string;
  benefits: string[];

  image: string;

  icon: React.ComponentType<{
    size?: number;
    className?: string;
  }>;
}

export const services: Service[] = [
  {
    slug: "emergency-plumbing",

    title: "Emergency Plumbing Services",

    shortTitle: "Emergency Plumbing",

    seoTitle: "24-Hour Emergency Plumber Houston | Rapid Burst Pipe Help",

    metaDescription:
      "Burst pipe, active leak, or sewage backup in Houston, TX? Connect directly with an independent 24/7 local emergency plumber now. Call (877) 587-3986.",

    keywords: [
      "emergency plumbing houston tx",
      "emergency plumber houston",
      "emergency plumbing services near me",
      "burst pipe repair houston",
      "24 hour plumber houston",
      "urgent plumbing repair houston tx",
    ],

    heroTitle: "Emergency Plumbing Services in Houston, TX",

    heroDescription:
      "Urgent assistance connecting Houston and Cypress homeowners with independent licensed plumbing contractors for burst pipes, active flooding, and sewer backups.",

    description:
      "Emergency plumbing problems can cause severe water damage and property disruption. PipeResque connects you with independent licensed plumbing contractors who can evaluate burst supply lines, sewer overflows, and active flooding across Greater Houston.",

    benefits: [
      "Urgent Phone Referral Matching",
      "Burst Pipe & Active Leak Response",
      "Major Sewer Backup Evaluation",
      "Direct Hotline: (877) 587-3986",
      "Independent Licensed Providers",
    ],

    image: "/images/services/emergency-plumbing.webp",

    icon: AlertTriangle,
  },

  {
    slug: "drain-cleaning",

    title: "Drain Cleaning Services",

    shortTitle: "Drain Cleaning",

    seoTitle: "Drain Cleaning & Main Line Clearing Houston, TX",

    metaDescription:
      "Slow drains or main sewer stoppages in Houston, TX? Connect with independent local plumbers for snaking & hydro-jetting. Call (877) 587-3986.",

    keywords: [
      "drain cleaning houston tx",
      "clogged drain houston",
      "hydro jetting houston",
      "sewer stoppage cypress tx",
      "unclog drain houston tx",
      "main sewer cleanout houston",
    ],

    heroTitle: "Drain Cleaning Services in Houston, TX",

    heroDescription:
      "Connect with independent local plumbing professionals for kitchen sinks, shower drains, hydro-jetting, and main sewer cleanouts across Greater Houston.",

    description:
      "Drain problems can result from grease buildup, hair accumulation, mineral scale, or root infiltration into Houston lateral lines. We connect you with local independent contractors equipped with motorized augers and high-pressure hydro-jetting.",

    benefits: [
      "Motorized Cable Snaking",
      "High-Pressure Hydro-Jetting",
      "Main Sewer Cleanout Clearing",
      "Kitchen & Bathroom Drain Help",
      "Independent Contractor Network",
    ],

    image: "/images/services/drain-cleaning.webp",

    icon: Droplets,
  },

  {
    slug: "water-heater-repair",

    title: "Water Heater Repair Services",

    shortTitle: "Water Heater Repair",

    seoTitle: "Gas & Tankless Water Heater Repair Houston, TX",

    metaDescription:
      "No hot water or leaking tank in Houston, TX? Connect with local pros for gas hot water heater repair, electric & tankless service. Call (877) 587-3986.",

    keywords: [
      "water heater repair houston",
      "gas hot water heater repair",
      "hot water heater repair houston tx",
      "tankless water heater repair houston",
      "water heater leaking houston",
      "attic water heater replacement houston",
    ],

    heroTitle: "Water Heater Repair Services in Houston, TX",

    heroDescription:
      "Independent contractor referral for water heater leaks, heating element failures, thermal expansion issues, and code compliance in Greater Houston.",

    description:
      "From leaking attic tanks to extinguished pilot lights and failed heating elements, water heater breakdowns disrupt household sanitation. PipeResque connects you with independent licensed plumbers serving the Greater Houston metropolitan area.",

    benefits: [
      "Gas & Electric Tank Systems",
      "Tankless Water Heater Diagnosis",
      "Attic Drain Pan & Relief Valve Inspection",
      "Sediment Flush & Element Replacement",
      "Licensed Independent Plumbers",
    ],

    image: "/images/services/water-heater-repair.webp",

    icon: Flame,
  },

  {
    slug: "gas-water-heater-repair",

    title: "Gas Water Heater Repair Services",

    shortTitle: "Gas Water Heater Repair",

    seoTitle: "Gas Water Heater Repair Houston TX | 24/7 Local Plumbers",

    metaDescription:
      "No hot water or pilot light out in Houston? Call (877) 587-3986 for 24/7 referral to licensed local gas water heater plumbers for safe same-day repairs.",

    keywords: [
      "gas hot water heater repair",
      "gas water heater repair houston tx",
      "gas hot water repairs",
      "gas water heater service",
      "gas water heater repair services",
      "water heater pilot light repair houston",
    ],

    heroTitle: "24/7 Gas Water Heater Repair in Houston, TX",

    heroDescription:
      "Safety-first referral connecting Houston homeowners with independent local plumbers for pilot light shutdowns, thermocouple faults, gas control valves, and leaking gas tanks.",

    description:
      "When a Houston gas water heater loses its pilot light, flashes a gas control error code, or leaks into an attic drain pan, PipeResque connects you 24/7 with independent licensed local plumbers for diagnostics and repair.",

    benefits: [
      "Thermocouple & Thermopile Diagnostics",
      "Gas Control Valve & Burner Service",
      "Attic Pan, T&P Valve & Flue Safety Checks",
      "24/7 Referral Line: (877) 587-3986",
      "Independent Licensed Local Plumbers",
    ],

    image: "/images/services/water-heater-repair.webp",

    icon: Flame,
  },

  {
    slug: "leak-detection",

    title: "Leak Detection Services",

    shortTitle: "Leak Detection",

    seoTitle: "Plumbing Leak Detection & Inspection Houston, TX",

    metaDescription:
      "Suspect a slab or hidden pipe leak in Houston, TX? Arrange non-invasive plumbing leak detection & inspection with local pros. Call (877) 587-3986.",

    keywords: [
      "plumbing leak detection",
      "plumbing leak inspection",
      "leak detection houston tx",
      "slab leak detection houston",
      "hidden water leak houston",
      "foundation leak detection houston",
      "under slab leak test houston",
    ],

    heroTitle: "Water Leak Detection in Houston, TX",

    heroDescription:
      "Connect with independent Houston leak detection contractors for precision acoustic listening, thermal imaging, and foundation slab leak diagnosis.",

    description:
      "Hidden water leaks beneath concrete foundation slabs or behind drywall cause structural damage and inflated water bills. We connect homeowners with independent plumbing specialists utilizing non-invasive acoustic, thermal, and hydrostatic testing.",

    benefits: [
      "Non-Invasive Acoustic Listening",
      "Infrared Thermal Imaging",
      "Under-Slab Hydrostatic Pressure Tests",
      "High Water Bill Investigation",
      "Independent Specialized Providers",
    ],

    image: "/images/services/leak-detection.webp",

    icon: Pipette,
  },

  {
    slug: "pipe-repair",

    title: "Pipe Repair Services",

    shortTitle: "Pipe Repair",

    seoTitle: "Burst & Copper Pipe Repair in Houston, TX",

    metaDescription:
      "Leaking or burst pipes in Houston, TX? Connect with independent licensed plumbers for copper, CPVC & PEX repiping and valve fixes. Call (877) 587-3986.",

    keywords: [
      "pipe repair houston tx",
      "burst pipe repair houston",
      "leaking water pipe houston",
      "pex repipe houston",
      "copper pipe repair houston",
    ],

    heroTitle: "Plumbing Pipe Repair Services in Houston, TX",

    heroDescription:
      "Information and referral options for frozen burst pipes, pinhole copper leaks, corroded galvanized lines, and whole-home PEX repiping across Greater Houston.",

    description:
      "Damaged water supply lines threaten drywall, flooring, and property structure. PipeResque connects Houston homeowners with independent licensed contractors for localized pipe spot repairs, valve replacements, and whole-home repiping.",

    benefits: [
      "Copper Pinhole Leak Repair",
      "PEX & CPVC Supply Line Fixes",
      "Frozen Pipe Thawing & Repair",
      "Main Water Shutoff Valve Replacement",
      "Independent Contractor Connection",
    ],

    image: "/images/services/pipe-repair.webp",

    icon: Wrench,
  },

  {
    slug: "sewer-line-repair",

    title: "Sewer Line Repair Services",

    shortTitle: "Sewer Line Repair",

    seoTitle: "Sewer Line Repair Houston TX | Backup & Trenchless Help",

    metaDescription:
      "Sewer backup, root intrusion, or shifted clay-soil main line in Houston, TX? Connect 24/7 with an independent sewer repair pro. Call (877) 587-3986.",

    keywords: [
      "sewer line repair houston tx",
      "emergency sewer repair houston",
      "sewer stoppage cypress tx",
      "sewer replacement houston",
      "sewer camera inspection houston",
      "trenchless sewer repair houston",
      "sewer backup repair houston tx",
    ],

    heroTitle: "Emergency Sewer Line Repair & Replacement in Houston, TX",

    heroDescription:
      "Connect with independent Houston and Cypress plumbing contractors specializing in emergency sewer stoppages, video camera inspections, hydro-jetting, and pipe replacement.",

    description:
      "Sewer line problems can cause raw wastewater to back up into bathtubs, toilets, and floor drains. Houston's expansive clay soil and mature tree roots often crack or belly underground sewer laterals. PipeResque connects you with independent licensed contractors for camera evaluations, hydro-jetting, trenchless CIPP lining, and excavation.",

    benefits: [
      "High-Definition Video Camera Inspections",
      "Emergency Sewer Backup Evaluation",
      "Trenchless CIPP Pipe Relining Options",
      "Tree Root Intrusion Hydro-Jetting",
      "Independent Licensed Plumbing Contractors",
    ],

    image: "/images/services/sewer-line-repair.webp",

    icon: ShowerHead,
  },

  {
    slug: "toilet-repair",

    title: "Toilet Repair Services",

    shortTitle: "Toilet Repair",

    seoTitle: "Toilet Repair, Clogs & Leaks Houston, TX",

    metaDescription:
      "Overflowing, leaking, or continuously running toilet in Houston, TX? Connect with independent local plumbers for wax rings & valve fixes: (877) 587-3986.",

    keywords: [
      "toilet repair houston tx",
      "clogged toilet repair houston",
      "running toilet repair houston",
      "toilet leak repair houston",
      "wax ring replacement houston",
    ],

    heroTitle: "Toilet Repair Services in Houston, TX",

    heroDescription:
      "Connect with independent Houston plumbing professionals for overflowing bowls, base wax-ring leaks, fill valve failures, and toilet replacements.",

    description:
      "Toilet problems can stem from trap obstructions, failed wax seals, worn flappers, or deeper main sewer backups. PipeResque connects Houston homeowners with independent licensed contractors for reliable diagnostics and repairs.",

    benefits: [
      "Stubborn Clog & Auger Clearing",
      "Base Leak & Wax Ring Replacement",
      "Fill Valve & Flush Mechanism Repair",
      "New Toilet Installation Help",
      "Independent Licensed Providers",
    ],

    image: "/images/services/toilet-repair.webp",

    icon: Toilet,
  },

  {
    slug: "faucet-repair",

    title: "Faucet Repair Services",

    shortTitle: "Faucet Repair",

    seoTitle: "Faucet & Hose Bibb Repair in Houston, TX",

    metaDescription:
      "Dripping kitchen faucet or leaking outdoor hose bibb in Houston, TX? Connect with independent plumbers for cartridge & fixture repairs: (877) 587-3986.",

    keywords: [
      "faucet repair houston tx",
      "leaky faucet repair houston",
      "kitchen faucet replacement houston",
      "hose bibb repair houston",
      "cartridge valve repair houston",
    ],

    heroTitle: "Faucet Repair Services in Houston, TX",

    heroDescription:
      "Connect with independent Greater Houston plumbers for leaking kitchen faucets, worn bathroom cartridges, under-sink supply lines, and outdoor hose bibbs.",

    description:
      "A dripping faucet or leaking outdoor sillcock wastes treated water and can damage cabinetry or exterior brick framing. PipeResque connects Houston homeowners with independent contractors for cartridge rebuilds, shutoff valves, and fixture swaps.",

    benefits: [
      "Kitchen & Bathroom Cartridge Fixes",
      "Under-Sink Supply Valve Replacement",
      "Frost-Free Outdoor Hose Bibbs",
      "Pressure & Aerator Diagnostics",
      "Independent Local Plumbing Pros",
    ],

    image: "/images/services/faucet-repair.webp",

    icon: Bath,
  },
  {
    slug: "commercial-plumbing",

    title: "Commercial Plumbing Services",

    shortTitle: "Commercial Plumbing",

    seoTitle: "Commercial Plumbing Services Houston, TX",

    metaDescription:
      "Need commercial plumbing in Houston, TX? Connect with independent licensed contractors for grease traps, backflow testing, drains & boilers: (877) 587-3986.",

    keywords: [
      "commercial plumbing houston tx",
      "commercial plumber houston",
      "grease trap drain cleaning houston",
      "commercial backflow testing houston",
      "commercial water heater houston",
    ],

    heroTitle: "Commercial Plumbing Referral in Houston, TX",

    heroDescription:
      "Connect with independent commercial plumbing contractors serving Houston offices, restaurants, retail centers, and multi-family properties.",

    description:
      "Commercial properties across Greater Houston face strict health-code standards for hot water delivery, backflow prevention, grease traps, and high-traffic restroom drains. PipeResque connects facility managers with independent commercial plumbers.",

    benefits: [
      "Commercial Hydro-Jetting & Drains",
      "Backflow Preventer Testing Prep",
      "Commercial Water Heaters & Boilers",
      "Restroom Flushometer & Valve Repairs",
      "Independent Commercial Contractors",
    ],

    image: "/images/services/commercial-plumbing.webp",

    icon: Building2,
  },

  {
    slug: "residential-plumbing",

    title: "Residential Plumbing Services",

    shortTitle: "Residential Plumbing",

    seoTitle: "Residential Plumbing Help in Houston, TX",

    metaDescription:
      "Need a residential plumber in Houston, TX? Connect with independent local contractors for leaks, slow drains, water heaters & repiping: (877) 587-3986.",

    keywords: [
      "residential plumbing houston tx",
      "residential plumber houston",
      "home plumbing repair houston",
      "house plumbing service houston",
      "greater houston home plumber",
    ],

    heroTitle: "Residential Plumbing Services in Houston, TX",

    heroDescription:
      "Referral assistance for Greater Houston homeowners needing trusted help with leaks, clogged drains, water heaters, shutoff valves, and everyday fixtures.",

    description:
      "Greater Houston homes experience unique stresses from expansive clay soil, coastal freeze events, and mineralized water. PipeResque connects homeowners with independent licensed plumbers for diagnostic inspections, repairs, and replacements.",

    benefits: [
      "Supply Line & Fixture Repairs",
      "Main Shutoff & PRV Valves",
      "Leak & Drainage Troubleshooting",
      "Whole-Home PEX Repiping Referrals",
      "Clear Independent Provider Terms",
    ],

    image: "/images/services/residential-plumbing.webp",

    icon: Home,
  },

  {
    slug: "expansion-tank-repair",

    title: "Expansion Tank Repair & Replacement",

    shortTitle: "Expansion Tank Repair",

    seoTitle: "Expansion Tank Repair Houston TX | Same-Day Service",

    metaDescription:
      "Leaking or waterlogged thermal expansion tank in Houston, TX? Call (877) 587-3986 now for same-day service & 24/7 emergency dispatch by local pros.",

    keywords: [
      "expansion tank repair houston",
      "water heater expansion tank replacement houston",
      "thermal expansion tank houston tx",
      "waterlogged expansion tank houston",
      "attic water heater expansion tank",
    ],

    heroTitle: "Water Heater Expansion Tank Repair in Houston, TX",

    heroDescription:
      "Connect with licensed local technicians in Houston & surrounding areas for thermal expansion tank testing, pressure calibration, and code-compliant replacement.",

    description:
      "Closed-loop municipal water systems across Greater Houston rely on properly pressurized thermal expansion tanks to protect water heaters, T&P relief valves, and supply piping from pressure spikes. PipeResque connects you with licensed local plumbers for same-day expansion tank replacement.",

    benefits: [
      "Bladder Pressure Testing & Calibration",
      "Code-Compliant Thermal Expansion Replacement",
      "T&P Relief Valve & PRV Diagnostics",
      "Attic & Garage Water Heater Protection",
      "Independent Licensed Local Technicians",
    ],

    image: "/images/services/water-heater-repair.webp",

    icon: Flame,
  },

  {
    slug: "slab-leak-repair",

    title: "Slab Leak Repair Services",

    shortTitle: "Slab Leak Repair",

    seoTitle: "Houston Slab Leak Repair | Acoustic Detection & Rerouting",

    metaDescription:
      "Warm floor spots, unexplained water bill spikes, or foundation moisture in Houston? Connect with an independent slab leak pro. Call (877) 587-3986.",

    keywords: [
      "slab leak repair houston tx",
      "under slab water leak houston",
      "slab leak reroute houston",
      "concrete slab pipe leak houston",
      "foundation water leak repair houston",
    ],

    heroTitle: "Slab Leak Repair & Rerouting in Houston, TX",

    heroDescription:
      "Connect with licensed local Houston specialists for acoustic slab leak locating, copper line rerouting, and foundation-safe pipe repair across Greater Houston.",

    description:
      "Expansive Beaumont clay soil shifts Houston concrete slab foundations seasonally, stressing under-slab hot and cold copper supply lines. PipeResque connects homeowners with licensed local technicians for non-invasive pinpointing, spot repairs, and overhead PEX reroutes.",

    benefits: [
      "Electronic Acoustic & Thermal Pinpointing",
      "Overhead PEX Rerouting Options",
      "Targeted Under-Slab Tunneling & Spot Fixes",
      "Hydrostatic Line Isolation Testing",
      "Independent Licensed Local Technicians",
    ],

    image: "/images/services/leak-detection.webp",

    icon: Pipette,
  },

  {
    slug: "hydro-jetting",

    title: "Hydro-Jetting Drain & Sewer Clearing",

    shortTitle: "Hydro-Jetting",

    seoTitle: "Hydro-Jetting Houston TX | Same-Day Drain Clearing",

    metaDescription:
      "Recurring grease clogs or tree roots in Houston sewer lines? Call (877) 587-3986 now for same-day service & fast local response by licensed pros.",

    keywords: [
      "hydro jetting houston tx",
      "sewer hydro jetting houston",
      "high pressure drain cleaning houston",
      "root clearing sewer line houston",
      "grease clog hydro jetting houston",
    ],

    heroTitle: "High-Pressure Hydro-Jetting in Houston, TX",

    heroDescription:
      "Connect with licensed local Houston plumbers equipped with 3,000–4,000 PSI hydro-jetters and video camera verification to clear heavy grease, scale, and roots.",

    description:
      "When cable snaking only punches a temporary hole through heavy kitchen grease or invasive tree roots, high-pressure hydro-jetting scours the full interior diameter of residential and commercial sewer laterals across Houston & surrounding areas.",

    benefits: [
      "Full-Diameter Pipe Scouring (3,000–4,000 PSI)",
      "Pre- and Post-Jetting Camera Checks",
      "Tree Root & Hardened Grease Removal",
      "Safe for Structurally Sound PVC & Cast Iron",
      "Independent Licensed Local Technicians",
    ],

    image: "/images/services/drain-cleaning.webp",

    icon: Droplets,
  },

  {
    slug: "trenchless-sewer-repair",

    title: "Trenchless Sewer Repair & CIPP Relining",

    shortTitle: "Trenchless Sewer Repair",

    seoTitle: "Trenchless Sewer Repair Houston | Same-Day Dispatch",

    metaDescription:
      "Need cracked sewer pipe repair in Houston without yard excavation? Call (877) 587-3986 now for fast local response & CIPP relining by local technicians.",

    keywords: [
      "trenchless sewer repair houston",
      "cipp pipe lining houston tx",
      "no dig sewer line replacement houston",
      "pipe bursting houston tx",
      "sewer pipe relining houston",
    ],

    heroTitle: "Trenchless Sewer Line Repair in Houston, TX",

    heroDescription:
      "Connect with licensed local Houston sewer contractors for cured-in-place pipe (CIPP) relining and pipe bursting that minimize disruption to lawns and driveways.",

    description:
      "Trenchless sewer rehabilitation restores cracked, root-intruded, or corroded underground sewer pipes through minimal access points—helping protect mature landscaping, patios, and driveways across Houston & surrounding areas.",

    benefits: [
      "Cured-in-Place Pipe (CIPP) Structural Lining",
      "Minimal Yard & Driveway Disruption",
      "HD Video Camera Pre-Qualification",
      "Pipe Bursting for Collapsed Laterals",
      "Independent Licensed Local Technicians",
    ],

    image: "/images/services/sewer-line-repair.webp",

    icon: ShowerHead,
  },

  {
    slug: "sewer-camera-inspection",

    title: "Sewer Camera Inspection Services",

    shortTitle: "Sewer Camera Inspection",

    seoTitle: "Sewer Camera Inspection Houston TX | Same-Day Help",

    metaDescription:
      "Recurring sewer backups or buying an older home in Houston? Call (877) 587-3986 now for same-day service & HD sewer camera diagnostics by local pros.",

    keywords: [
      "sewer camera inspection houston tx",
      "video sewer scope houston",
      "main sewer line inspection houston",
      "cast iron sewer scope houston",
      "sewer line locator houston tx",
    ],

    heroTitle: "HD Sewer Camera Inspection in Houston, TX",

    heroDescription:
      "Connect with licensed local Houston plumbers for waterproof fiber-optic sewer video inspections that pinpoint cracks, pipe bellies, offsets, and tree roots.",

    description:
      "Before authorizing excavation or repeated drain snaking, a fiber-optic sewer camera inspection reveals the exact condition, depth, and fault location inside underground main sewer lines across Houston & surrounding areas.",

    benefits: [
      "Real-Time HD Fiber-Optic Pipe Diagnostics",
      "Pinpoint Depth & Sonde Pipe Locating",
      "Root, Crack & Pipe-Belly Identification",
      "Pre-Purchase Older Home Sewer Scopes",
      "Independent Licensed Local Technicians",
    ],

    image: "/images/services/sewer-line-repair.webp",

    icon: ShowerHead,
  },

  {
    slug: "gas-line-repair",

    title: "Gas Line Repair & Pressure Testing",

    shortTitle: "Gas Line Repair",

    seoTitle: "Gas Line Repair Houston TX | Licensed Local Pros",

    metaDescription:
      "Need gas line leak testing, repair, or City of Houston permit help? Call (877) 587-3986 now for fast local response from licensed local technicians.",

    keywords: [
      "gas line repair houston tx",
      "gas leak detection houston tx",
      "gas line pressure test houston permit",
      "natural gas plumber houston",
      "red tag gas line repair houston",
    ],

    heroTitle: "Gas Line Leak Testing & Repair in Houston, TX",

    heroDescription:
      "Connect with licensed local Houston plumbers for natural gas pressure testing, CenterPoint red-tag restoration, underground gas line repair, and municipal permitting.",

    description:
      "If you smell gas, evacuate immediately and call your gas utility. Once your line is isolated or red-tagged, PipeResque connects Houston homeowners with licensed local technicians for pressure testing, leak repair, and city permit inspection support.",

    benefits: [
      "Static Pressure & Isolation Leak Testing",
      "CenterPoint Red-Tag Clearance Repairs",
      "City of Houston Permit Coordination",
      "Underground & Appliance Gas Line Repair",
      "Independent Licensed Local Technicians",
    ],

    image: "/images/services/pipe-repair.webp",

    icon: Wrench,
  },

  {
    slug: "polybutylene-pipe-replacement",

    title: "Polybutylene Pipe Replacement & Repiping",

    shortTitle: "Polybutylene Pipe Replacement",

    seoTitle: "Polybutylene Pipe Replacement Houston, TX | Local Pros",

    metaDescription:
      "Gray polybutylene water pipes leaking in Houston, TX? Upgrade to PEX or copper with licensed local technicians in Houston & nearby. Call (877) 587-3986.",

    keywords: [
      "polybutylene pipe replacement houston",
      "polybutylene repipe houston tx",
      "gray water pipe replacement houston",
      "pex repipe houston tx",
      "whole home repiping houston",
    ],

    heroTitle: "Polybutylene Pipe Replacement in Houston, TX",

    heroDescription:
      "Connect with licensed local Houston plumbers to replace aging 1978–1995 gray polybutylene water lines with durable Type A PEX or Type L copper piping.",

    description:
      "Gray polybutylene supply lines installed in Houston homes between the late 1970s and mid-1990s become brittle from chlorinated municipal water and can burst without warning. PipeResque connects homeowners with licensed local technicians for whole-home PEX or copper repiping and pressure-tested code upgrades.",

    benefits: [
      "Whole-Home PEX-A & Copper Repiping",
      "Chlorine-Degraded Pipe Replacement",
      "New Quarter-Turn Isolation & Shutoff Valves",
      "Pressure-Tested Attic & Wall Supply Lines",
      "Independent Licensed Local Technicians",
    ],

    image: "/images/services/pipe-repair.webp",

    icon: Wrench,
  },

  {
    slug: "burst-pipe-repair",
    title: "Emergency Burst Pipe Repair",
    shortTitle: "Burst Pipe Repair",
    seoTitle: "Emergency Burst Pipe Repair Houston, TX | 24/7 Dispatch",
    metaDescription:
      "Active burst pipe flooding your Houston home? Paid 24/7 emergency dispatch for attic PEX, copper, CPVC & freeze bursts. Call 877-587-3986 now.",
    keywords: [
      "burst pipe repair houston tx",
      "emergency burst pipe houston",
      "frozen pipe burst repair houston",
      "attic pipe leak houston",
    ],
    heroTitle: "Emergency Burst Pipe Repair in Houston, TX",
    heroDescription:
      "Paid 24/7 emergency dispatch connecting Houston homeowners with independent licensed plumbers for active attic, wall, and yard burst pipe isolation and repair.",
    description:
      "Rapid emergency shutoff, pressure isolation, and PEX-A or Type L copper burst pipe replacement across Greater Houston attics, walls, and exterior risers.",
    benefits: [
      "45–75 Min Priority Dispatch",
      "Attic PEX-A & Copper Repair",
      "Seized Main Shutoff Upgrades",
      "Static Pressure & PRV Check",
    ],
    image: "/images/services/pipe-repair.webp",
    icon: AlertTriangle,
  },

  {
    slug: "slab-leak-detection",
    title: "Slab Leak Detection & Repair",
    shortTitle: "Slab Leak Detection",
    seoTitle: "Slab Leak Detection & Repair Houston, TX | Non-Invasive",
    metaDescription:
      "Warm floor spot, high water bill, or hissing sound under your Houston foundation? Acoustic slab leak detection & PEX reroutes. Call 877-587-3986.",
    keywords: [
      "slab leak detection houston tx",
      "slab leak repair houston",
      "under slab water leak houston",
      "overhead pex reroute houston",
    ],
    heroTitle: "Slab Leak Detection & Repair in Houston, TX",
    heroDescription:
      "Non-invasive electronic acoustic pinpointing, thermal imaging, and overhead attic PEX rerouting for Greater Houston concrete slab homes.",
    description:
      "Protect your Houston foundation from Beaumont clay slab shifts using non-invasive acoustic locating and overhead PEX reroutes without destructive jackhammering.",
    benefits: [
      "Acoustic & Thermal Pinpointing",
      "Non-Invasive Overhead PEX Reroutes",
      "Static Line Isolation Testing",
      "Insurance Diagnostic Reports",
    ],
    image: "/images/services/leak-detection.webp",
    icon: Pipette,
  },

  {
    slug: "sewer-drain-cleaning",
    title: "Sewer Line Backup & Hydro Jetting",
    shortTitle: "Sewer & Hydro Jetting",
    seoTitle: "Sewer Line Backup & Hydro Jetting Houston, TX | 24/7",
    metaDescription:
      "Raw sewage backing up into Houston tubs or drains? 24/7 emergency main sewer clearing, 4,000 PSI hydro jetting & HD camera scopes. Call 877-587-3986.",
    keywords: [
      "sewer drain cleaning houston tx",
      "sewer line backup houston",
      "hydro jetting houston tx",
      "main sewer clog houston",
    ],
    heroTitle: "Sewer Line Backup & Hydro Jetting in Houston, TX",
    heroDescription:
      "Paid 24/7 emergency clearing for raw sewage backups, oak root intrusion, and grease-blocked Houston sewer laterals with 4,000 PSI hydro-jetting and HD cameras.",
    description:
      "Full-diameter 3,000–4,000 PSI rotary hydro-jetting and waterproof fiber-optic camera diagnostics for Greater Houston main sewer backups and cast-iron lines.",
    benefits: [
      "4,000 PSI Rotary Hydro Jetting",
      "HD Fiber-Optic Camera Scopes",
      "Tree Root & Grease Clearing",
      "Exterior Cleanout Emergency Access",
    ],
    image: "/images/services/sewer-line-repair.webp",
    icon: ShowerHead,
  },

  {
    slug: "tankless-water-heater",
    title: "Tankless Water Heater Installation",
    shortTitle: "Tankless Water Heaters",
    seoTitle: "Tankless Water Heater Installation & Repair Houston, TX",
    metaDescription:
      "Upgrade to endless hot water or fix a tankless error code in Houston, TX. Licensed Navien, Rinnai & Rheem installers & descaling. Call 877-587-3986.",
    keywords: [
      "tankless water heater installation houston",
      "tankless water heater repair houston",
      "tankless descaling houston tx",
      "navien rinnai plumber houston",
    ],
    heroTitle: "Tankless Water Heater Installation & Repair in Houston, TX",
    heroDescription:
      "Eliminate attic tank flood risks with condensing gas tankless installations, error-code diagnostics, and annual hard-water descaling across Greater Houston.",
    description:
      "Licensed condensing gas tankless installation, BTU gas line sizing, scale filtration, and annual flushing tailored to Greater Houston hard water.",
    benefits: [
      "Attic-Safe Wall-Mounted Upgrades",
      "Navien, Rinnai & Rheem Diagnostics",
      "Annual Hard-Water Descaling Flush",
      "Gas Sizing & Municipal Permits",
    ],
    image: "/images/services/water-heater-repair.webp",
    icon: Flame,
  },

  {
    slug: "emergency-drain-cleaning",
    title: "Emergency Drain Clog Removal",
    shortTitle: "Emergency Drain Cleaning",
    seoTitle: "Emergency Drain Clog Removal Houston, TX | 24/7 Clearing",
    metaDescription:
      "Overflowing toilet, backed-up kitchen sink, or clogged shower drain in Houston? Paid 24/7 motorized drain augering & jetting. Call 877-587-3986.",
    keywords: [
      "emergency drain cleaning houston tx",
      "clogged toilet emergency houston",
      "kitchen sink backup houston",
      "24 hour drain clearing houston",
    ],
    heroTitle: "Emergency Drain Clog Removal in Houston, TX",
    heroDescription:
      "Paid 24/7 emergency motorized drain augering and mini-jetting for overflowing toilets, double-basin kitchen backups, and clogged showers across Houston.",
    description:
      "Immediate motorized drain clearing and branch-line evaluation to stop overflowing fixtures and catch hidden main sewer blockages early.",
    benefits: [
      "24/7 Overflow & Backup Clearing",
      "Motorized Augers & Mini-Jetting",
      "Kitchen Grease & Tub Hair Clogs",
      "Main Sewer Line Cross-Check",
    ],
    image: "/images/services/drain-cleaning.webp",
    icon: Droplets,
  },

  {
    slug: "24-7-emergency-plumber",
    title: "24/7 Emergency Plumber Dispatch",
    shortTitle: "24/7 Emergency Plumber",
    seoTitle: "24/7 Emergency Plumber Dispatch Houston, TX | Call Now",
    metaDescription:
      "Need a 24/7 emergency plumber in Houston, TX right now? Paid immediate dispatch for burst pipes, raw sewage backups, flooding & gas leaks: 877-587-3986.",
    keywords: [
      "24 7 emergency plumber houston",
      "24 hour plumber houston tx",
      "emergency plumber near me houston",
      "weekend emergency plumber houston",
    ],
    heroTitle: "24/7 Emergency Plumber Dispatch in Houston, TX",
    heroDescription:
      "Paid 24/7 emergency repair and installation dispatch connecting Greater Houston homeowners directly with independent licensed local plumbing technicians.",
    description:
      "Round-the-clock emergency plumbing dispatch across 16 Greater Houston areas for burst pipes, active flooding, sewer backups, slab leaks, gas red tags, and water heaters.",
    benefits: [
      "24/7/365 Paid Emergency Dispatch",
      "16 Greater Houston Service Areas",
      "Upfront On-Site Contractor Quotes",
      "Direct Line: 877-587-3986",
    ],
    image: "/images/services/emergency-plumbing.webp",
    icon: AlertTriangle,
  },
];