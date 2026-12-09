export const siteConfig = {
  // Business
  company: "PipeResque",
  tagline: "24/7 Greater Houston Emergency Plumbing Referral Service",

  // Website
  website: "https://www.piperesque.com",
  domain: "piperesque.com",

  // Contact
  phone: "+18775873986",
  phoneDisplay: "(877) 587-3986",
  email: "resquepipe@gmail.com",

  // Leave blank if not using WhatsApp
  whatsapp: "",

  // Location
  address: "Houston, TX",
  city: "Houston",
  state: "Texas",
  stateCode: "TX",
  country: "United States",
  countryCode: "US",
  zip: "77002",

  // Core ZIP coverage (Houston core + high-intent suburb hubs)
  coreZipCodes: {
    houstonCoreRange: "77002-77099",
    springRange: "77373-77389",
    cypress: ["77429", "77433"],
    richmond: ["77406", "77469"],
    featured: [
      "77002",
      "77007",
      "77008",
      "77024",
      "77055",
      "77069",
      "77099",
      "77373",
      "77379",
      "77386",
      "77388",
      "77389",
      "77429",
      "77433",
      "77406",
      "77469",
    ],
  },

  // SEO
  businessType: "Plumbing Referral Service",
  primaryKeyword: "Emergency Plumber Houston TX",
  serviceArea: "Greater Houston, Texas",

  // Social (Fill only when real accounts are created)
  facebook: "",
  instagram: "",
  x: "",
  linkedin: "",
  youtube: "",

  // Images
  logo: "/logo.png",
  favicon: "/favicon.ico",
  ogImage: "/images/emergency.webp",

  // Hours
  openingHours: "Mo-Su 00:00-23:59",
  emergencyService: true,

  // Google
  googleMaps: "",
  googleBusinessProfile: "",

  // Contact Page
  contactPage: "/contact",

  // Service Areas
  serviceAreas: [
    "Houston",
    "Pasadena",
    "Sugar Land",
    "Pearland",
    "Missouri City",
    "Katy",
    "Cypress",
    "Spring",
    "The Woodlands",
    "Richmond",
  ],
} as const;

export type SiteConfig = typeof siteConfig;