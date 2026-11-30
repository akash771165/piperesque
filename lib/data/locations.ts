export interface Location {
  slug: string;
  city: string;
  state: string;
  stateCode: string;
}

export const locations: Location[] = [
  {
    slug: "houston",
    city: "Houston",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "katy",
    city: "Katy",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "sugar-land",
    city: "Sugar Land",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "cypress",
    city: "Cypress",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "spring",
    city: "Spring",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "pearland",
    city: "Pearland",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "pasadena",
    city: "Pasadena",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "richmond",
    city: "Richmond",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "missouri-city",
    city: "Missouri City",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "the-woodlands",
    city: "The Woodlands",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "hedwig-village",
    city: "Hedwig Village",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "memorial-city",
    city: "Memorial City",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "huntwick-forest",
    city: "Huntwick Forest",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "the-heights",
    city: "The Heights",
    state: "Texas",
    stateCode: "TX",
  },
  {
    slug: "west-university",
    city: "West University",
    state: "Texas",
    stateCode: "TX",
  },
];

export type LocationContent = {
  intro: string;
  description: string;
  county: string;
  zipSample: string;
  localSoilAndWater: string;
  housingProfile: string;
};

export const locationContent: Record<string, LocationContent> = {
  houston: {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners across Houston, Texas.",
    description:
      "Find information about emergency plumbing, drain cleaning, hydro-jetting, water heater repair, slab leak detection, and sewer line repair in Houston.",
    county: "Harris County",
    zipSample: "77001–77099",
    localSoilAndWater:
      "Expansive Beaumont Formation clay shifts foundations seasonally while surface water from Lake Houston and the Trinity River drives calcium scale in water heaters.",
    housingProfile:
      "Inner-loop neighborhoods mix pre-1975 cast-iron sewer laterals and galvanized piping with modern outer-ring PEX repipes and attic tank installations.",
  },

  katy: {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners across Katy, Texas.",
    description:
      "Connect with independent local plumbers serving Katy for emergency leaks, drain clearing, hard-water heater descaling, and sewer diagnostics.",
    county: "Fort Bend, Harris & Waller Counties",
    zipSample: "77449, 77450, 77493, 77494",
    localSoilAndWater:
      "West Houston/Katy Municipal Utility Districts (MUDs) supply groundwater and blended surface water with notable hardness minerals and fluctuating static pressure across expanding subdivisions.",
    housingProfile:
      "Many 1990s–2020s master-planned slab homes feature copper slab loops or PEX manifolds, attic-mounted gas water heaters requiring drain-pan compliance, and backyard sewer cleanouts.",
  },

  "sugar-land": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Sugar Land, Texas.",
    description:
      "Find independent Sugar Land plumbing professionals for slab leak detection, sewer camera checks, water heater repair, and drain cleaning.",
    county: "Fort Bend County",
    zipSample: "77478, 77479, 77498",
    localSoilAndWater:
      "Alluvial Brazos River valley clay soils and mature live oaks place lateral stress on buried PVC and older sewer cleanouts throughout First Colony and Greatwood.",
    housingProfile:
      "1980s–2000s two-story slab foundations commonly experience copper pinhole leaks beneath slabs or thermal-expansion dripping on closed municipal water loops.",
  },

  cypress: {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners across Cypress, Texas (77410, 77429, 77433).",
    description:
      "Connect with independent local plumbers in Cypress, TX for sewer stoppages and backups, slab leak inspections, high water pressure PRV fixes, and gas water heater repair.",
    county: "Harris County",
    zipSample: "77410, 77429, 77433",
    localSoilAndWater:
      "Northwest Harris County clay soils expand and contract seasonally—shifting backyard sewer laterals and causing recurring sewer stoppages—while local MUD water systems frequently deliver static pressures above 75–80 PSI alongside hardness minerals that wear down PRVs and water heater anode rods.",
    housingProfile:
      "Master-planned Cypress communities such as Fairfield, Bridgeland, Towne Lake, and Coles Crossing commonly pair slab-on-grade foundations and rear-yard sewer cleanouts with attic-mounted gas water heaters and PEX/CPVC supply runs vulnerable to hard winter freezes.",
  },

  spring: {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Spring, Texas.",
    description:
      "Reach independent plumbers serving Spring, TX for tree-root sewer backups, freeze burst pipes, drain jetting, and tankless water heater repair.",
    county: "Harris & Montgomery Counties",
    zipSample: "77373, 77379, 77386, 77388",
    localSoilAndWater:
      "Sandy-clay soil transitions and dense pine and oak canopies along Spring Creek accelerate root intrusion into residential sewer lateral joints.",
    housingProfile:
      "Established 1970s–1990s subdivisions and newer northern corridors contain mixed galvanized/copper water lines, aging cast-iron branch drains, and garage or attic water heaters.",
  },

  pearland: {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Pearland, Texas.",
    description:
      "Connect with independent plumbing contractors serving Pearland, TX for soil-shift sewer line issues, slab leaks, drain cleaning, and water heaters.",
    county: "Brazoria County",
    zipSample: "77581, 77584, 77588",
    localSoilAndWater:
      "Coastal plains Gulf clay retains groundwater moisture around buried pipes, contributing to external soil-line settling and bellies on long residential sewer laterals.",
    housingProfile:
      "A blend of older Brazoria County ranch homes and newer Shadow Creek developments requires both aging drain rehabilitation and closed-loop thermal expansion protection.",
  },

  pasadena: {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Pasadena, Texas.",
    description:
      "Find independent local plumbers in Pasadena, TX for corroded galvanized pipe replacement, sewer backups, leak detection, and water heater service.",
    county: "Harris County",
    zipSample: "77502, 77503, 77504, 77505",
    localSoilAndWater:
      "Coastal humidity near the Ship Channel and Southeast Harris County clay soils accelerate atmospheric corrosion on exterior hose bibbs and aging metallic drain fittings.",
    housingProfile:
      "Significant inventory of 1950s–1970s residences means cast-iron under-slab drain corrosion, low water pressure from rusted galvanized lines, and sewer cleanout upgrades are common needs.",
  },

  richmond: {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Richmond, Texas.",
    description:
      "Connect with independent plumbers serving Richmond, TX for leak detection, drain clearing, sewer camera checks, and water heater repairs.",
    county: "Fort Bend County",
    zipSample: "77406, 77407, 77469",
    localSoilAndWater:
      "Fort Bend MUD water supply and shrinking-swelling clay soils near the Brazos River create seasonal foundation movement and elevated mineral buildup in tank water heaters.",
    housingProfile:
      "Mix of historic downtown structures and expansive master-planned developments requiring pressure-reducing valve maintenance, PEX freeze repairs, and sewer cleanout access.",
  },

  "missouri-city": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Missouri City, Texas.",
    description:
      "Connect with independent Missouri City plumbers for sewer cleanout clearing, root intrusion hydro-jetting, slab leak tests, and water heater repair.",
    county: "Fort Bend & Harris Counties",
    zipSample: "77459, 77489",
    localSoilAndWater:
      "Mature neighborhood landscaping and expansive clay soils around Quail Valley and Sienna create recurring sewer joint offsets and root infiltration.",
    housingProfile:
      "Late-1970s to contemporary slab construction frequently benefits from video camera sewer checks, slab leak acoustic pinpointing, and PRV calibration.",
  },

  "the-woodlands": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in The Woodlands, Texas.",
    description:
      "Find independent plumbing contractors serving The Woodlands, TX for pine-root drain jetting, tankless descaling, leak detection, and pipe repairs.",
    county: "Montgomery County",
    zipSample: "77380, 77381, 77382, 77384",
    localSoilAndWater:
      "Heavy pine and oak root systems combined with Montgomery County groundwater minerals drive root-related main sewer slowdowns and tankless heat-exchanger scale.",
    housingProfile:
      "Multi-story custom homes and wooded-lot estates often rely on tankless water heaters, recirculating hot-water pumps, and backflow preventer assemblies.",
  },

  "hedwig-village": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Hedwig Village, TX (Memorial Villages, 77024).",
    description:
      "Connect with licensed local plumbers serving Hedwig Village, TX for emergency sewer line repair, cast-iron pipe camera checks, slab leak detection, and drain clearing.",
    county: "Harris County",
    zipSample: "77024",
    localSoilAndWater:
      "Mature live oak canopies and expansive West Houston clay soils throughout Hedwig Village place heavy root pressure and seasonal shifting on buried cast-iron and PVC sewer laterals.",
    housingProfile:
      "A mix of established 1960s Memorial Villages ranch estates and newer custom residences requires non-invasive sewer camera inspections, trenchless relining options, and high-capacity water heater service.",
  },

  "memorial-city": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Memorial City, Houston, TX (77024, 77055).",
    description:
      "Connect with licensed local plumbers in Memorial City for non-invasive slab leak detection, sewer camera diagnostics, emergency burst pipes, and water heater repair.",
    county: "Harris County",
    zipSample: "77024, 77055",
    localSoilAndWater:
      "Expansive Beaumont clay beneath Memorial City subdivisions shifts concrete foundations seasonally, causing under-slab copper pinhole leaks and main sewer lateral joint offsets.",
    housingProfile:
      "Established Memorial-area slab-on-grade homes and townhomes commonly require acoustic slab leak pinpointing, hydrostatic sewer testing, and thermal expansion tank upgrades.",
  },

  "huntwick-forest": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Huntwick Forest, Houston, TX (77069).",
    description:
      "Connect with licensed local plumbers serving Huntwick Forest (77069) for main drain cleaning, hydro-jetting, tree-root sewer stoppages, and emergency plumbing.",
    county: "Harris County",
    zipSample: "77069",
    localSoilAndWater:
      "Cypress Creek corridor clay-loam soils and mature hardwood root systems in Huntwick Forest frequently infiltrate older residential main drains and backyard sewer cleanouts.",
    housingProfile:
      "1970s–1980s two-story slab homes along Champion Forest and FM 1960 often contain original cast-iron branch drains, aging copper supply lines, and attic tank water heaters.",
  },

  "the-heights": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in Houston Heights, TX (77007, 77008).",
    description:
      "Connect with licensed local plumbers serving The Heights for pier-and-beam sewer line repair, cast-iron replacement, leak detection, and same-day drain clearing.",
    county: "Harris County",
    zipSample: "77007, 77008",
    localSoilAndWater:
      "Inner-loop clay soil expansion combined with century-old neighborhood tree roots stresses both pier-and-beam cast-iron drain stacks and newer townhome PVC sewer connections.",
    housingProfile:
      "Historic bungalows on pier-and-beam foundations alongside modern three-story townhomes require tailored sewer camera diagnostics, galvanized supply repiping, and freeze protection.",
  },

  "west-university": {
    intro:
      "Explore plumbing service information and independent contractor referrals for homeowners in West University Place, TX (77005).",
    description:
      "Connect with licensed local plumbers serving West University Place (77005) for trenchless sewer line repair, acoustic leak detection, tankless water heaters, and emergency plumbing.",
    county: "Harris County",
    zipSample: "77005",
    localSoilAndWater:
      "Dense mature tree canopies and moisture-sensitive Inner-Loop clay soils make root intrusion and underground lateral shifts frequent causes of main sewer backups in West University.",
    housingProfile:
      "Custom multi-story homes and historic properties with tight lot lines benefit from trenchless CIPP sewer relining, electronic slab leak pinpointing, and pressure-reducing valve service.",
  },
};
