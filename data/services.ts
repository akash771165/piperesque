export interface ServicePricingRow {
  scenario: string;
  severity: "Critical" | "Urgent" | "Standard";
  houstonBallpark: string;
  typicalDuration: string;
}

export interface ServiceChecklistStep {
  title: string;
  action: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface EnterpriseService {
  slug: string;
  name: string;
  shortName: string;
  category: "Emergency" | "Water Heaters" | "Leaks & Gas" | "Drains & Sewer";
  seoTitle: string;
  metaDescription: string;
  heroBadge: string;
  heroHeadline: string;
  heroSubheadline: string;
  dispatchWindow: string;
  houstonContext: string[];
  warningSigns: string[];
  pricingTable: ServicePricingRow[];
  safetyChecklist: ServiceChecklistStep[];
  repairProcess: string[];
  faqs: ServiceFaqItem[];
  relatedSlugs: string[];
}

export const ENTERPRISE_SERVICES: EnterpriseService[] = [
  {
    slug: "burst-pipe-repair",
    name: "Emergency Burst Pipe Repair",
    shortName: "Burst Pipe Repair",
    category: "Emergency",
    seoTitle: "Emergency Burst Pipe Repair Houston, TX | 24/7 Dispatch",
    metaDescription:
      "Active burst pipe flooding your Houston home? Paid 24/7 emergency dispatch for attic PEX, copper, CPVC & freeze bursts. Call 877-587-3986 now.",
    heroBadge: "24/7 Critical Flooding Dispatch",
    heroHeadline: "Emergency Burst Pipe Repair in Houston, TX",
    heroSubheadline:
      "Water pouring from an attic line, garage wall, or exterior riser? Connect immediately with an independent licensed Houston plumber for pressure isolation and same-day pipe repair.",
    dispatchWindow: "45–75 min emergency arrival across Greater Houston",
    houstonContext: [
      "Houston homes routinely route domestic water trunks through unconditioned vented attics and along north-facing brick walls. During Gulf Coast Arctic cold snaps or sudden 80+ PSI municipal pressure surges, copper, CPVC, and aging galvanized lines split abruptly and release up to 8–12 gallons per minute onto drywall ceilings.",
      "Independent licensed plumbers dispatched through PipeResque carry Type L copper, freeze-resilient PEX-A expansion fittings, brass quarter-turn ball valves, and pressure-testing gauges on every emergency truck to isolate active breaks and restore safe water service on the first visit.",
    ],
    warningSigns: [
      "Water actively pouring through ceiling drywall, recessed light cans, or garage walls",
      "Sudden catastrophic drop in water pressure across every household faucet",
      "Continuous rushing water sound inside walls or attic chases when all fixtures are off",
      "Bulging wet ceiling paint, buckled hardwood floors, or rapidly spinning curb water meter",
    ],
    pricingTable: [
      { scenario: "Accessible Attic or Garage Burst Pipe Spot Repair", severity: "Critical", houstonBallpark: "$285 – $650", typicalDuration: "1 – 2 hrs" },
      { scenario: "Behind-Drywall / Brick-Wall Freeze Split Repair", severity: "Critical", houstonBallpark: "$450 – $975", typicalDuration: "2 – 3 hrs" },
      { scenario: "Exterior Main Yard Water Service Line Break", severity: "Critical", houstonBallpark: "$650 – $1,850", typicalDuration: "2 – 5 hrs" },
      { scenario: "Seized Main Shutoff Valve Upgrade (Ball Valve)", severity: "Urgent", houstonBallpark: "$295 – $595", typicalDuration: "1 – 1.5 hrs" },
    ],
    safetyChecklist: [
      { title: "Close your main water shutoff valve immediately", action: "Turn the quarter-turn ball valve on your exterior garage wall 90 degrees, or shut the curb valve inside the municipal meter box." },
      { title: "Drain residual pressure from the lowest faucet", action: "Open an exterior hose bibb or 1st-floor cold tub tap to relieve trapped attic line pressure." },
      { title: "Cut electrical breakers near wet ceilings", action: "If water drips near ceiling lights, outlets, or garage panels, switch off those breakers at the main panel." },
      { title: "Relieve sagging ceiling drywall safely", action: "Place a large trash bin underneath and poke one small relief hole in a bulging paint bubble to prevent a full sheetrock collapse." },
    ],
    repairProcess: [
      "Confirm complete water isolation and static pressure drop on the compromised trunk line.",
      "Cut back split copper, brittle CPVC, or corroded galvanized tubing to sound pipe walls.",
      "Install code-compliant PEX-A expansion or Type L copper replacement sections with insulated hangers.",
      "Pressurize the full domestic system, inspect adjacent freeze-prone zones, and verify zero meter movement.",
    ],
    faqs: [
      {
        question: "How fast can a plumber arrive for an active burst pipe in Houston?",
        answer:
          "Independent emergency technicians stationed across Harris, Fort Bend, and Montgomery Counties typically quote 45 to 75 minute dispatch windows for active flooding, depending on traffic and freeze-event volume.",
      },
      {
        question: "Should a burst CPVC or copper attic pipe be repaired with PEX-A?",
        answer:
          "In most Houston attics, transitioning the damaged section to freeze-tolerant PEX-A with heavy closed-cell insulation reduces repeat freeze splits because PEX-A expands slightly when ice forms instead of shattering like rigid CPVC.",
      },
      {
        question: "Will the plumber also check my water pressure after fixing a burst pipe?",
        answer:
          "Yes. Independent technicians check static house pressure—if municipal supply exceeds 80 PSI, installing or replacing a Pressure Reducing Valve (PRV) protects the rest of your home from secondary blowouts.",
      },
    ],
    relatedSlugs: ["24-7-emergency-plumber", "slab-leak-detection", "water-heater-repair"],
  },
  {
    slug: "water-heater-repair",
    name: "Water Heater Repair & Replacement",
    shortName: "Water Heater Repair",
    category: "Water Heaters",
    seoTitle: "Water Heater Repair & Replacement Houston, TX | Same-Day",
    metaDescription:
      "Leaking attic water heater or no hot water in Houston? Paid 24/7 emergency dispatch for gas, electric & tankless repairs or swaps. Call 877-587-3986.",
    heroBadge: "Same-Day Gas & Electric Tank Service",
    heroHeadline: "Water Heater Repair & Replacement in Houston, TX",
    heroSubheadline:
      "Water pooling in an attic drain pan, dead gas pilot, or cold showers? Connect directly with licensed Houston plumbers for component repairs or code-compliant same-day tank replacement.",
    dispatchWindow: "Same-day dispatch across Houston, Katy, Sugar Land & Cypress",
    houstonContext: [
      "Houston's mineralized surface-and-groundwater blends leave heavy calcium sediment at the bottom of 40- and 50-gallon storage tanks. Combined with 130°F summer attic temperatures, most standard Houston water heaters fail between years 8 and 11—often by splitting a bottom seam directly above second-floor ceilings.",
      "Dispatched licensed plumbers evaluate whether your unit needs a targeted repair (gas control valve, thermocouple, heating element, T&P relief valve, or thermal expansion tank) or a full code-compliant replacement complete with a metal drain pan, pan shutoff sensor, and City of Houston permit support.",
    ],
    warningSigns: [
      "Warm water dripping from the exterior roof soffit PVC overflow pipe",
      "Rusty hot water, loud rumbling/popping noises, or lukewarm showers",
      "Standing water inside the garage or attic water heater catch pan",
      "Gas pilot light repeatedly going out or tripped 240V electric reset button",
    ],
    pricingTable: [
      { scenario: "Thermostat, Element, Igniter or T&P Valve Repair", severity: "Urgent", houstonBallpark: "$245 – $575", typicalDuration: "1 – 2 hrs" },
      { scenario: "Thermal Expansion Tank Replacement (Code Upgrade)", severity: "Urgent", houstonBallpark: "$295 – $550", typicalDuration: "1 hr" },
      { scenario: "40–50 Gal Garage Gas/Electric Water Heater Swap", severity: "Urgent", houstonBallpark: "$1,450 – $2,650", typicalDuration: "2.5 – 4 hrs" },
      { scenario: "Attic 50 Gal Water Heater Swap (Pan + Code Kit)", severity: "Critical", houstonBallpark: "$1,850 – $3,350", typicalDuration: "3 – 5 hrs" },
    ],
    safetyChecklist: [
      { title: "Close the cold-water inlet valve above the tank", action: "Turn the top shutoff handle clockwise or 90 degrees to stop fresh pressurized water from refilling a leaking tank." },
      { title: "Shut off fuel or electricity immediately", action: "Flip the dedicated double-pole water heater breaker to OFF, or turn the gas control dial to OFF and close the inline gas shutoff." },
      { title: "Do not touch scalding T&P relief discharge water", action: "Water escaping from the side Temperature & Pressure valve can exceed 140°F—keep children and pets clear." },
      { title: "Clear attic ladder or garage closet access", action: "Move vehicles and storage boxes so the plumber can safely lower an old sediment-heavy tank." },
    ],
    repairProcess: [
      "Test gas supply pressure, burner ignition, thermostats, heating elements, and tank shell integrity.",
      "Inspect drain pan, T&P discharge termination, flue draft, and thermal expansion tank bladder.",
      "Provide upfront repair vs. replacement options before starting work.",
      "Complete repair or code-compliant tank swap, pressure-test connections, and verify safe 120°F hot-water delivery.",
    ],
    faqs: [
      {
        question: "Should I repair or replace a 10-year-old leaking water heater in Houston?",
        answer:
          "If water is leaking from the internal steel tank shell itself, repair is impossible and immediate replacement is required. On units under 6 years old with dry shells, replacing a faulty gas valve, thermostat, or element is usually cost-effective.",
      },
      {
        question: "Why is an attic water heater replacement more expensive than a garage swap?",
        answer:
          "Attic installations require two technicians to safely drain and haul a 160+ lb sediment-filled tank through tight pull-down stairs, plus code-mandated drain pans, secondary overflow lines, and thermal expansion tanks.",
      },
      {
        question: "Can a licensed plumber install a new water heater the same day?",
        answer:
          "Yes. Independent Houston plumbing providers maintain local distributor access to commercial-grade Bradford White, Rheem, and A.O. Smith tanks for same-day installation.",
      },
    ],
    relatedSlugs: ["tankless-water-heater", "burst-pipe-repair", "gas-line-repair"],
  },
  {
    slug: "slab-leak-detection",
    name: "Slab Leak Detection & Repair",
    shortName: "Slab Leak Detection",
    category: "Leaks & Gas",
    seoTitle: "Slab Leak Detection & Repair Houston, TX | Non-Invasive",
    metaDescription:
      "Warm floor spot, high water bill, or hissing sound under your Houston foundation? Acoustic slab leak detection & PEX reroutes. Call 877-587-3986.",
    heroBadge: "Non-Invasive Acoustic & Thermal Pinpointing",
    heroHeadline: "Slab Leak Detection & Repair in Houston, TX",
    heroSubheadline:
      "Protect your Houston concrete foundation without destructive guesswork. Connect with licensed specialists using electronic acoustic listening, thermal imaging, and overhead PEX rerouting.",
    dispatchWindow: "Same-day diagnostic dispatch across Greater Houston",
    houstonContext: [
      "Greater Houston sits on expansive Beaumont and Lissie gumbo clay that heaves vertically during heavy rains and shrinks during summer drought. That constant soil flexing abrades pressurized under-slab copper water lines against concrete aggregate until pinhole leaks open beneath kitchens, bathrooms, and hallways.",
      "Unchecked slab leaks erode supporting sub-slab soil, buckle hardwood floors, fuel mold behind baseboards, and add hundreds of dollars to monthly municipal water bills. Independent Houston leak specialists pinpoint the compromised line electronically and typically bypass the slab entirely via an overhead PEX-A reroute—saving your tile and foundation.",
    ],
    warningSigns: [
      "Unexplained warm or hot spot on tile, laminate, or carpeted concrete floors",
      "City of Houston or MUD water bill jumping 30%–200% with normal usage",
      "Water meter leak indicator spinning while every household faucet is shut off",
      "Sound of running water near baseboards, damp carpet edges, or foundation cracks",
    ],
    pricingTable: [
      { scenario: "Electronic Acoustic & Thermal Slab Leak Locating", severity: "Urgent", houstonBallpark: "$375 – $650", typicalDuration: "1.5 – 2.5 hrs" },
      { scenario: "Single-Line Overhead Attic PEX Reroute (No Jackhammer)", severity: "Urgent", houstonBallpark: "$1,450 – $2,950", typicalDuration: "4 – 8 hrs" },
      { scenario: "Direct Slab Access Spot Repair (Single Pinhole)", severity: "Urgent", houstonBallpark: "$1,650 – $3,200", typicalDuration: "1 day" },
      { scenario: "Under-Slab Tunneling Repair (Sewer/Drain Line)", severity: "Critical", houstonBallpark: "$3,800 – $8,500+", typicalDuration: "2 – 4 days" },
    ],
    safetyChecklist: [
      { title: "Verify the leak at your curb water meter", action: "Turn off all indoor faucets and ice makers, lift the meter lid, and watch the small red triangle or low-flow dial for 60 seconds." },
      { title: "Close the water heater cold-inlet valve if floors feel warm", action: "Stopping hot-water loop pressure immediately cuts off the majority of under-slab copper leaks while leaving cold drinking water on." },
      { title: "Document elevated water bills for insurance review", action: "Save recent utility bills and take photos of any warped baseboards or damp grout lines." },
      { title: "Do not break concrete before electronic pinpointing", action: "Water travels along sub-slab channels and often surfaces 10–15 feet away from the actual pipe breach." },
    ],
    repairProcess: [
      "Perform static isolation pressure testing to separate hot supply, cold supply, and drain leaks.",
      "Deploy electronic acoustic amplifiers and infrared thermography to mark the exact pipe run.",
      "Present clear overhead PEX reroute vs. spot access repair pricing with timeline.",
      "Cap abandoned under-slab tubing, pressure-test the new bypass, and verify zero meter drift.",
    ],
    faqs: [
      {
        question: "Do plumbers have to jackhammer my Houston tile floor to fix a slab leak?",
        answer:
          "Usually no. In most Greater Houston homes, licensed plumbers cap both ends of the leaking under-slab copper line and run a new insulated PEX-A supply line overhead through the attic, leaving flooring completely intact.",
      },
      {
        question: "How accurate is electronic slab leak detection?",
        answer:
          "Professional acoustic listening combined with line-isolation pressure gauges and thermal imaging typically narrows the leak zone to within a 1-to-2 foot radius without cutting walls or concrete.",
      },
      {
        question: "Does Texas homeowners insurance cover slab leak repairs?",
        answer:
          "Many Texas policies cover access and egress costs (locating, tunneling, or tearing out/restoring flooring) while excluding the physical pipe repair itself, depending on your endorsement. Technicians provide diagnostic documentation you can submit to your carrier.",
      },
    ],
    relatedSlugs: ["burst-pipe-repair", "sewer-drain-cleaning", "24-7-emergency-plumber"],
  },
  {
    slug: "sewer-drain-cleaning",
    name: "Sewer Line Backup & Hydro Jetting",
    shortName: "Sewer & Hydro Jetting",
    category: "Drains & Sewer",
    seoTitle: "Sewer Line Backup & Hydro Jetting Houston, TX | 24/7",
    metaDescription:
      "Raw sewage backing up into Houston tubs or drains? 24/7 emergency main sewer clearing, 4,000 PSI hydro jetting & HD camera scopes. Call 877-587-3986.",
    heroBadge: "24/7 Main Sewer & Hydro-Jetting Dispatch",
    heroHeadline: "Sewer Line Backup & Hydro Jetting in Houston, TX",
    heroSubheadline:
      "Multiple drains backing up, gurgling toilets, or overflowing yard cleanouts? Connect immediately with licensed Houston sewer technicians equipped with HD cameras and 4,000 PSI hydro-jetters.",
    dispatchWindow: "45–75 min emergency sewer dispatch across Greater Houston",
    houstonContext: [
      "Across Houston, Cypress, The Heights, Montrose, and Spring, expansive gumbo clay shifts buried 4-inch sewer laterals until PVC joints separate or pre-1970 cast-iron mains crack. Mature live oak and pine roots rapidly invade those hairline gaps, trapping grease, flushable wipes, and scale.",
      "Standard mechanical cables only poke a temporary hole through heavy roots and grease. High-pressure 3,000–4,000 PSI rotary hydro-jetting paired with a fiber-optic video camera inspection scours the full interior diameter clean and proves whether your sewer pipe is structurally sound or needs targeted repair.",
    ],
    warningSigns: [
      "Wastewater backing up into lowest-level bathtubs or showers when a toilet flushes",
      "Multiple household sinks, tubs, and toilets draining slowly simultaneously",
      "Raw sewage overflowing from the 4-inch exterior yard cleanout cap",
      "Persistent sewer gas odors indoors or unusually lush green patches across the yard",
    ],
    pricingTable: [
      { scenario: "Main Sewer Cleanout Mechanical Cable Clearing", severity: "Critical", houstonBallpark: "$245 – $495", typicalDuration: "1 – 1.5 hrs" },
      { scenario: "HD Fiber-Optic Sewer Camera Inspection & Locate", severity: "Urgent", houstonBallpark: "$225 – $450", typicalDuration: "45 – 90 min" },
      { scenario: "High-Pressure 4,000 PSI Hydro Jetting (Grease/Roots)", severity: "Critical", houstonBallpark: "$450 – $975", typicalDuration: "1.5 – 3 hrs" },
      { scenario: "Localized Sewer Spot Repair / Cleanout Install", severity: "Urgent", houstonBallpark: "$1,650 – $4,200", typicalDuration: "1 day" },
    ],
    safetyChecklist: [
      { title: "Halt all indoor water usage immediately", action: "Stop washing machines, dishwashers, showers, and toilet flushing so wastewater stops rising in downstairs tubs." },
      { title: "Never pour caustic chemical drain cleaners into standing backups", action: "Strong lye or acid chemicals cannot clear a main sewer stoppage and create severe splash hazards for technicians." },
      { title: "Locate your exterior 4-inch yard cleanout", action: "Look in front flowerbeds or along side exterior walls for white PVC or brass cleanout caps—do not open them indoors." },
      { title: "Keep children and pets clear of backed-up floor drains", action: "Treat raw wastewater as a biohazard and ventilate affected bathrooms." },
    ],
    repairProcess: [
      "Relieve main line pressure safely through the exterior cleanout and clear active blockage.",
      "Insert a waterproof HD fiber-optic sewer camera to diagnose roots, grease, pipe bellies, or collapsed cast iron.",
      "Deploy regulated 3,000–4,000 PSI rotary hydro-jetting nozzles to scour the full pipe bore clean.",
      "Perform a post-clearing video verification run and map any structural faults with an electronic sonde locator.",
    ],
    faqs: [
      {
        question: "What is the difference between snaking and hydro-jetting a Houston sewer line?",
        answer:
          "Cable snaking punches a narrow path through a soft blockage to restore temporary drainage, whereas 3,000–4,000 PSI hydro-jetting uses directional water jets to strip hardened cooking grease, scale, and dense tree roots off the entire 360-degree pipe wall.",
      },
      {
        question: "Should a camera inspection be done before hydro-jetting older Houston cast iron?",
        answer:
          "Yes. On pre-1970 homes in The Heights, Montrose, or Pasadena, a camera scope confirms the cast-iron wall is structurally solid before applying high-pressure jetting.",
      },
      {
        question: "Why does my downstairs bathtub fill up when the washing machine drains?",
        answer:
          "High-volume discharge from a washing machine hits a main sewer lateral blockage and backs up into the lowest open drain fixture in your home—typically a ground-floor tub or shower.",
      },
    ],
    relatedSlugs: ["emergency-drain-cleaning", "24-7-emergency-plumber", "slab-leak-detection"],
  },
  {
    slug: "gas-line-repair",
    name: "Gas Line Leak Detection & Repair",
    shortName: "Gas Line Repair",
    category: "Leaks & Gas",
    seoTitle: "Gas Line Leak Detection & Repair Houston, TX | Licensed",
    metaDescription:
      "Gas leak or CenterPoint red tag in Houston? Licensed plumbers for static pressure testing, underground gas line repair & city permits. Call 877-587-3986.",
    heroBadge: "Licensed Natural Gas & Red-Tag Clearance",
    heroHeadline: "Gas Line Leak Detection & Repair in Houston, TX",
    heroSubheadline:
      "CenterPoint Energy shut off your gas meter, or need licensed natural gas leak testing and City of Houston permit clearance? Connect with Texas-licensed master plumbers now.",
    dispatchWindow: "Priority same-day dispatch across Greater Houston",
    houstonContext: [
      "When CenterPoint Energy detects a leak at your meter or inside your home, they immediately lock the meter and issue a red tag. Utility crews do not repair homeowner-side gas piping—Texas law requires a licensed plumber to isolate the leak, complete code-compliant repairs, pass a static pressure test, and obtain municipal inspection clearance before gas service is restored.",
      "Across Greater Houston, shifting clay soils corrode buried black-iron yard gas lines running to pool heaters, outdoor kitchens, and standby generators, while aging attic threaded joints loosen over decades of thermal expansion.",
    ],
    warningSigns: [
      "Distinct sulfur or rotten-egg mercaptan odor near appliances, attics, or exterior meters",
      "CenterPoint Energy red tag and locked gas meter requiring licensed pressure test",
      "Hissing sound near black-iron gas risers, water heaters, or furnace shutoff valves",
      "Dead or discolored grass patches directly above an underground yard gas line",
    ],
    pricingTable: [
      { scenario: "Static Gas System Pressure Test & Electronic Leak Locate", severity: "Critical", houstonBallpark: "$295 – $575", typicalDuration: "1 – 2 hrs" },
      { scenario: "Accessible Appliance Valve or Attic Joint Gas Repair", severity: "Critical", houstonBallpark: "$375 – $895", typicalDuration: "1.5 – 3 hrs" },
      { scenario: "CenterPoint Red-Tag Clearance + Municipal Permit Test", severity: "Critical", houstonBallpark: "$550 – $1,450", typicalDuration: "Same/Next day" },
      { scenario: "Underground Poly Yard Gas Line Replacement (Pool/Gen)", severity: "Urgent", houstonBallpark: "$1,450 – $3,600+", typicalDuration: "1 – 2 days" },
    ],
    safetyChecklist: [
      { title: "Evacuate immediately if you smell natural gas", action: "Leave the building right away with all family members and pets—leave doors open as you exit." },
      { title: "Do not operate light switches, phones, or garage doors inside", action: "Any electrical spark or pilot flame can ignite accumulated natural gas." },
      { title: "Call CenterPoint Energy Emergency (713-659-2111 / 911) from outside", action: "Have the gas utility secure the street meter first if an active gas odor is present." },
      { title: "Call 877-587-3986 for licensed repair & pressure-test restoration", action: "Once safe or red-tagged, a Texas-licensed plumber locates the leak, performs the repair, and coordinates permit inspection." },
    ],
    repairProcess: [
      "Isolate appliances and attach calibrated manometer/pressure gauges to verify static pressure hold.",
      "Pinpoint leaking threaded joints, valves, or buried lines using electronic combustible gas detectors.",
      "Replace corroded black-iron segments or install corrosion-proof yellow PE poly gas pipe underground.",
      "Pull required City of Houston or suburb permit, pass municipal inspector test, and coordinate CenterPoint unlock.",
    ],
    faqs: [
      {
        question: "How long does it take to get gas turned back on after a CenterPoint red tag in Houston?",
        answer:
          "Once a licensed plumber repairs the leak and passes a static pressure test, they submit the municipal permit inspection. Most City of Houston and suburb inspections clear within 24–48 business hours, after which CenterPoint unlocks the meter.",
      },
      {
        question: "Why do underground gas lines to Houston pool heaters and generators leak?",
        answer:
          "Older buried black-iron steel gas pipes corrode rapidly in Houston's wet, acidic gumbo clay. Modern code replaces buried runs with corrosion-proof yellow polyethylene (PE) gas piping with tracer wire and anodeless risers.",
      },
      {
        question: "Can a licensed plumber add a new gas line for a standby generator or tankless heater?",
        answer:
          "Yes. Dispatched Texas-licensed plumbers calculate total BTU load, verify meter capacity, size new trunk lines accurately, and pull municipal permits.",
      },
    ],
    relatedSlugs: ["tankless-water-heater", "water-heater-repair", "24-7-emergency-plumber"],
  },
  {
    slug: "tankless-water-heater",
    name: "Tankless Water Heater Installation",
    shortName: "Tankless Water Heaters",
    category: "Water Heaters",
    seoTitle: "Tankless Water Heater Installation & Repair Houston, TX",
    metaDescription:
      "Upgrade to endless hot water or fix a tankless error code in Houston, TX. Licensed Navien, Rinnai & Rheem installers & descaling. Call 877-587-3986.",
    heroBadge: "Endless Hot Water & Attic-Safe Upgrades",
    heroHeadline: "Tankless Water Heater Installation & Repair in Houston, TX",
    heroSubheadline:
      "Eliminate the flood risk of 50-gallon attic tanks or fix sudden ignition error codes. Connect with licensed Houston plumbers for condensing gas tankless installations and annual descaling.",
    dispatchWindow: "Same-day repair & 24–48 hr turnkey installation across Houston",
    houstonContext: [
      "Replacing a bulky 50-gallon attic storage tank with a wall-mounted condensing gas tankless water heater removes hundreds of pounds of standing water from above your Houston drywall ceiling while delivering continuous hot water for multi-shower households.",
      "Because Houston water runs 8–12 grains hard, proper tankless installations must include isolation service valves, scale-inhibitor filters, dedicated 3/4-inch gas sizing, and condensate neutralizers—all installed to City of Houston and suburb plumbing codes.",
    ],
    warningSigns: [
      "Flashing digital error codes (ignition failure, scale warning, or flow sensor fault)",
      "Cold-water sandwich fluctuations during simultaneous showers",
      "Visible calcium weeping around isolation valves or condensate drain lines",
      "Existing attic storage tank past year 8 risking ceiling flood damage",
    ],
    pricingTable: [
      { scenario: "Annual Tankless Descaling Flush & Filter Clean", severity: "Standard", houstonBallpark: "$185 – $325", typicalDuration: "1 hr" },
      { scenario: "Tankless Ignition, Flow Sensor or Fan Repair", severity: "Urgent", houstonBallpark: "$325 – $785", typicalDuration: "1.5 – 2.5 hrs" },
      { scenario: "Direct Like-for-Like Gas Tankless Swap", severity: "Urgent", houstonBallpark: "$2,600 – $4,100", typicalDuration: "3 – 5 hrs" },
      { scenario: "Full Tank-to-Tankless Conversion (Gas + Venting)", severity: "Standard", houstonBallpark: "$3,600 – $5,800", typicalDuration: "5 – 8 hrs" },
    ],
    safetyChecklist: [
      { title: "Record the exact numeric error code before resetting", action: "Take a quick photo of the LED display code (e.g., Code 11, 12, or E003) before cycling power so the technician arrives with matching parts." },
      { title: "Close the cold isolation valve if the unit leaks", action: "Turn the blue-handled isolation valve under the tankless cabinet 90 degrees and unplug the 120V cord." },
      { title: "Protect exterior wall-mounted units during freezes", action: "Verify freeze-protection power stays plugged in and insulate exposed copper stub-outs before sub-32°F nights." },
      { title: "Verify natural gas meter access", action: "Clear gates around your exterior gas meter so the installer can confirm BTU capacity." },
    ],
    repairProcess: [
      "Calculate peak simultaneous GPM hot-water demand and verify gas line BTU sizing.",
      "Install condensing gas tankless unit with stainless/PVC venting, isolation flush valves, and condensate neutralizer.",
      "Add scale-prevention filtration tailored to Greater Houston water hardness.",
      "Commission gas pressure, verify temperature stability across multiple fixtures, and review annual flush schedule.",
    ],
    faqs: [
      {
        question: "Does a tankless water heater eliminate attic ceiling flood risk in Houston?",
        answer:
          "Yes—dramatically. Tankless units store less than half a gallon inside the heat exchanger instead of 50 gallons sitting above your bedrooms, and they are often relocated cleanly onto an exterior or garage wall.",
      },
      {
        question: "How often do tankless water heaters need descaling in Houston?",
        answer:
          "Manufacturers and local licensed plumbers recommend flushing Houston tankless units once every 12 months to dissolve Gulf Coast calcium scale and preserve the 12-to-15-year heat exchanger warranty.",
      },
      {
        question: "Do I need a larger gas line when switching from a tank to tankless in Houston?",
        answer:
          "High-output 199,000 BTU tankless heaters require adequate gas volume (typically 3/4-inch dedicated supply). Your licensed plumber checks existing pipe sizing and meter pressure before quoting installation.",
      },
    ],
    relatedSlugs: ["water-heater-repair", "gas-line-repair", "burst-pipe-repair"],
  },
  {
    slug: "emergency-drain-cleaning",
    name: "Emergency Drain Clog Removal",
    shortName: "Emergency Drain Cleaning",
    category: "Drains & Sewer",
    seoTitle: "Emergency Drain Clog Removal Houston, TX | 24/7 Clearing",
    metaDescription:
      "Overflowing toilet, backed-up kitchen sink, or clogged shower drain in Houston? Paid 24/7 motorized drain augering & jetting. Call 877-587-3986.",
    heroBadge: "24/7 Clogged Drain & Overflow Dispatch",
    heroHeadline: "Emergency Drain Clog Removal in Houston, TX",
    heroSubheadline:
      "Standing water in a kitchen sink, overflowing bathroom toilet, or backed-up shower pan? Call 877-587-3986 for paid 24/7 emergency drain clearing across Greater Houston.",
    dispatchWindow: "45–75 min emergency dispatch across Houston & suburbs",
    houstonContext: [
      "Grease emulsified with Houston hard-water soap residue hardens like concrete inside 2-inch horizontal kitchen branch lines, while hair and mineral scale choke bathroom P-traps and drum traps. When plunging fails or water backs up into an adjacent basin, motorized professional cabling clears the obstruction without cracking PVC or cast-iron traps.",
      "Dispatched local technicians evaluate whether your clog is an isolated fixture trap blockage or an early warning sign of a deeper main sewer lateral stoppage—preventing sudden raw-sewage overflows.",
    ],
    warningSigns: [
      "Toilet water rising to the rim after flushing or backing up into the adjacent shower",
      "Double-basin kitchen sink filling both sides when the garbage disposal runs",
      "Foul rotting-grease or sewage odor rising from bathroom or laundry drains",
      "Repeated slow drains returning days after using store-bought chemical openers",
    ],
    pricingTable: [
      { scenario: "Toilet Auger / Bathroom Sink / Tub Clog Clearing", severity: "Urgent", houstonBallpark: "$165 – $325", typicalDuration: "45 – 60 min" },
      { scenario: "Kitchen Sink / Disposal Branch Line Motorized Snaking", severity: "Urgent", houstonBallpark: "$225 – $425", typicalDuration: "1 – 1.5 hrs" },
      { scenario: "Main Cleanout Drain Clearing (Multiple Fixtures)", severity: "Critical", houstonBallpark: "$265 – $550", typicalDuration: "1 – 2 hrs" },
      { scenario: "Heavy Grease Kitchen Line Mini-Jetting", severity: "Urgent", houstonBallpark: "$395 – $750", typicalDuration: "1.5 – 2 hrs" },
    ],
    safetyChecklist: [
      { title: "Turn off the toilet shutoff valve behind the base if overflowing", action: "Rotate the small oval chrome valve clockwise to stop tank refills from flooding bathroom floors." },
      { title: "Stop running the garbage disposal and dishwasher", action: "Running a dishwasher with a clogged kitchen branch forces soapy water out of the air gap and under-sink traps." },
      { title: "Do not mix chemical drain cleaners", action: "Combining bleach and acid drain openers generates hazardous fumes and melts thin plastic P-traps." },
      { title: "Clear items from inside the under-sink cabinet", action: "Removing cleaning bottles gives the plumber direct access to the P-trap and wall stub-out cleanout." },
    ],
    repairProcess: [
      "Test adjacent fixtures to distinguish a localized fixture clog from a main sewer line blockage.",
      "Protect flooring and cabinetry before opening cleanout plugs or P-traps.",
      "Clear the obstruction using properly sized motorized cable heads or high-pressure mini-jetters.",
      "Flush with hot water, verify smooth full-volume drainage, and advise on preventing repeat buildup.",
    ],
    faqs: [
      {
        question: "Why does my Houston kitchen sink clog again every few months?",
        answer:
          "Hand snakes only poke a small opening through soft cooking grease lining the pipe walls. Motorized cable cutters or small-line hydro-jetting strip the hardened grease ring completely off the pipe interior.",
      },
      {
        question: "Can a single clogged toilet actually mean my main sewer line is blocked?",
        answer:
          "Yes. If flushing the toilet causes bubbles in the nearby shower or tub drain, the clog sits downstream in the shared branch or main sewer lateral rather than inside the toilet trap.",
      },
      {
        question: "Are emergency drain technicians available nights and weekends in Houston?",
        answer:
          "Yes. Calling 877-587-3986 connects you 24/7 with independent local plumbing professionals for paid emergency drain clearing.",
      },
    ],
    relatedSlugs: ["sewer-drain-cleaning", "24-7-emergency-plumber", "burst-pipe-repair"],
  },
  {
    slug: "24-7-emergency-plumber",
    name: "24/7 Emergency Plumber Dispatch",
    shortName: "24/7 Emergency Plumber",
    category: "Emergency",
    seoTitle: "24/7 Emergency Plumber Dispatch Houston, TX | Call Now",
    metaDescription:
      "Need a 24/7 emergency plumber in Houston, TX right now? Paid immediate dispatch for burst pipes, raw sewage backups, flooding & gas leaks: 877-587-3986.",
    heroBadge: "Live 24/7 Greater Houston CST Dispatch",
    heroHeadline: "24/7 Emergency Plumber Dispatch in Houston, TX",
    heroSubheadline:
      "Active water flooding, burst supply lines, overflowing toilets, or raw sewage backups cannot wait until morning. Call 877-587-3986 for paid 24/7 emergency plumbing dispatch.",
    dispatchWindow: "45–75 min priority dispatch across 16 Greater Houston areas",
    houstonContext: [
      "Plumbing emergencies strike Houston homes at the worst possible hours—3:00 AM attic tank blowouts, Sunday afternoon main sewer backups, and sub-freezing midnight pipe bursts. Every minute of uncontrolled flow saturates drywall, ruins baseboards, and escalates restoration costs.",
      "PipeResque connects Houston, Katy, Sugar Land, Cypress, Pearland, Spring, Pasadena, and Inner Loop homeowners directly to independent licensed emergency plumbers via Plumbing Work Pros (Leads Smart Inc.) for rapid, paid on-site diagnostics and repair.",
    ],
    warningSigns: [
      "Uncontrolled water pouring from ceilings, walls, under-sink valves, or yard mains",
      "Raw sewage backing up into ground-floor tubs, showers, or floor drains",
      "Leaking 40- or 50-gallon attic water heater threatening ceiling collapse",
      "Sudden loss of water pressure, active slab leak, or CenterPoint gas red tag",
    ],
    pricingTable: [
      { scenario: "After-Hours Emergency Dispatch & Diagnostic Isolation", severity: "Critical", houstonBallpark: "$149 – $275", typicalDuration: "30 – 60 min" },
      { scenario: "Emergency Burst Pipe / Active Leak Repair", severity: "Critical", houstonBallpark: "$285 – $895", typicalDuration: "1 – 2.5 hrs" },
      { scenario: "Emergency Main Sewer Backup Clearing", severity: "Critical", houstonBallpark: "$295 – $795", typicalDuration: "1 – 2 hrs" },
      { scenario: "Emergency Water Heater Shutoff & Same-Day Swap", severity: "Urgent", houstonBallpark: "$1,450 – $3,250", typicalDuration: "2.5 – 5 hrs" },
    ],
    safetyChecklist: [
      { title: "Shut off your home main water valve first", action: "Locate the quarter-turn ball valve on your exterior wall or shut the curb meter valve to halt indoor flooding immediately." },
      { title: "Turn off electricity near standing water", action: "Do not walk through water near live outlets, extension cords, or garage breaker panels." },
      { title: "Stop all water usage during sewage backups", action: "Pause showers, laundry, and toilet flushing until the main cleanout is cleared." },
      { title: "Have your ZIP code and shutoff status ready when calling", action: "Sharing whether water is isolated and where the leak originates speeds technician routing." },
    ],
    repairProcess: [
      "Call 877-587-3986 to verify your Houston ZIP code and active emergency severity.",
      "Connect with an independent licensed local plumbing technician stationed near your corridor.",
      "Receive transparent on-site diagnostics and written repair pricing before work begins.",
      "Complete permanent emergency repair, pressure-test the system, and restore safe water or drainage.",
    ],
    faqs: [
      {
        question: "Is 877-587-3986 answered 24 hours a day in Houston, including holidays?",
        answer:
          "Yes. Our paid emergency repair and installation referral line connects Houston homeowners 24/7/365 with independent licensed local plumbing providers.",
      },
      {
        question: "Are emergency plumbing repairs billed upfront before work begins?",
        answer:
          "Independent dispatched technicians inspect the active failure on site and present clear repair pricing for your approval before performing paid repair work.",
      },
      {
        question: "What Houston areas are covered for 24/7 emergency dispatch?",
        answer:
          "Coverage spans all 16 Greater Houston hubs including Houston Metro, Katy, Sugar Land, Cypress, Pearland, Spring, Pasadena, The Heights, Montrose, Memorial, Midtown, Bellaire, Clear Lake, Humble, Baytown, and League City.",
      },
    ],
    relatedSlugs: ["burst-pipe-repair", "sewer-drain-cleaning", "water-heater-repair"],
  },
];

export const ENTERPRISE_SERVICES_BY_SLUG: Record<string, EnterpriseService> =
  Object.fromEntries(ENTERPRISE_SERVICES.map((service) => [service.slug, service]));

export function getEnterpriseServiceBySlug(slug: string): EnterpriseService | undefined {
  return ENTERPRISE_SERVICES_BY_SLUG[slug];
}

export function getRelatedEnterpriseServices(service: EnterpriseService): EnterpriseService[] {
  return service.relatedSlugs
    .map((slug) => ENTERPRISE_SERVICES_BY_SLUG[slug])
    .filter((item): item is EnterpriseService => Boolean(item));
}
