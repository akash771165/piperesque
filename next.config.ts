import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  output: "standalone",

  reactStrictMode: true,

  compress: true,

  poweredByHeader: false,

  trailingSlash: false,

  generateEtags: true,

  images: {
    formats: ["image/avif", "image/webp"],

    qualities: [65, 75, 80, 90],

    minimumCacheTTL: 31536000,

    remotePatterns: [],
  },

  experimental: {
    optimizePackageImports: ["lucide-react"],
    reactDebugChannel: false,
  },

  async redirects() {
    return [
      // 1. Specific Houston & area root consolidations (specific rules before generic wildcards)
      { source: "/service-areas/houston", destination: "/", permanent: true },
      { source: "/areas/houston-metro", destination: "/", permanent: true },
      { source: "/areas/memorial", destination: "/service-areas/memorial-city", permanent: true },
      { source: "/areas/cypress", destination: "/service-areas/cypress", permanent: true },
      { source: "/areas/spring", destination: "/location/spring/drain-cleaning", permanent: true },
      { source: "/areas/katy", destination: "/service-areas/katy", permanent: true },
      { source: "/areas/sugar-land", destination: "/service-areas/sugar-land", permanent: true },
      { source: "/areas/pearland", destination: "/service-areas/pearland", permanent: true },
      { source: "/areas/pasadena", destination: "/service-areas/pasadena", permanent: true },
      { source: "/areas/the-heights", destination: "/service-areas/the-heights", permanent: true },
      { source: "/areas/bellaire", destination: "/service-areas/bellaire", permanent: true },
      { source: "/areas/humble", destination: "/service-areas/humble", permanent: true },
      { source: "/areas/baytown", destination: "/service-areas/baytown", permanent: true },
      { source: "/areas", destination: "/service-areas", permanent: true },

      // 2. Service & Houston location consolidations -> canonical /services/* winners (no chains)
      { source: "/services/24-7-emergency-plumber", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/services/slab-leak-detection", destination: "/services/slab-leak-repair", permanent: true },
      { source: "/location/houston/24-7-emergency-plumber", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/location/houston/slab-leak-detection", destination: "/services/slab-leak-repair", permanent: true },
      { source: "/location/houston/emergency-plumbing", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/location/houston/sewer-line-repair", destination: "/services/sewer-line-repair", permanent: true },
      { source: "/location/houston/water-heater-repair", destination: "/services/water-heater-repair", permanent: true },
      { source: "/location/houston/:service", destination: "/services/:service", permanent: true },
      { source: "/location/houston", destination: "/services/emergency-plumbing", permanent: true },

      // 3. Inner-loop & neighborhood /location/:area/:service -> canonical /service-areas/:area
      {
        source: "/location/:area(huntwick-forest|hedwig-village|memorial-city|the-heights|west-university)/:service",
        destination: "/service-areas/:area",
        permanent: true,
      },

      // 4. Individual suburb /location/:city hub pages -> canonical winners
      { source: "/location/cypress", destination: "/service-areas/cypress", permanent: true },
      { source: "/service-areas/spring", destination: "/location/spring/drain-cleaning", permanent: true },
      { source: "/location/spring", destination: "/location/spring/drain-cleaning", permanent: true },
      { source: "/location/katy", destination: "/service-areas/katy", permanent: true },
      { source: "/location/sugar-land", destination: "/service-areas/sugar-land", permanent: true },
      { source: "/location/pearland", destination: "/service-areas/pearland", permanent: true },
      { source: "/location/pasadena", destination: "/service-areas/pasadena", permanent: true },
      { source: "/location/richmond", destination: "/service-areas/richmond", permanent: true },
      { source: "/location/missouri-city", destination: "/service-areas/missouri-city", permanent: true },
      { source: "/location/the-woodlands", destination: "/service-areas/the-woodlands", permanent: true },
      { source: "/location/tomball", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/location/conroe", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/location/league-city", destination: "/services/emergency-plumbing", permanent: true },

      // 5. Duplicate & overlapping blog posts -> canonical guide / service hubs
      { source: "/blog/24-hour-plumber-houston-tx", destination: "/blog/emergency-plumber-near-me-houston", permanent: true },
      { source: "/blog/24-hour-emergency-plumber-houston", destination: "/blog/emergency-plumber-near-me-houston", permanent: true },
      { source: "/blog/best-plumber-houston-tx", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/blog/emergency-plumber-houston-cost-guide", destination: "/houston-plumbing-cost-guide", permanent: true },
      { source: "/blog/emergency-plumber-houston-cost-2026", destination: "/houston-plumbing-cost-guide", permanent: true },
      { source: "/blog/gas-line-repair-houston-tx", destination: "/services/gas-line-repair", permanent: true },
      { source: "/blog/commercial-plumbing-houston-tx", destination: "/services/commercial-plumbing", permanent: true },

      // 6. Deleted low-priority blog posts -> relevant service/guide pages
      { source: "/blog/faucet-repair-houston-tx", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/blog/garbage-disposal-repair-houston-tx", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/blog/toilet-repair-houston-tx", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/blog/shower-repair-houston-tx", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/blog/bathtub-repair-houston-tx", destination: "/services/emergency-plumbing", permanent: true },
      { source: "/blog/emergency-drain-cleaning-houston-tx", destination: "/blog/emergency-drain-cleaning-houston", permanent: true },
      { source: "/blog/burst-pipe-repair-houston", destination: "/blog/burst-pipe-repair-houston-tx", permanent: true },

      // 7. Service area city pages for deleted cities
      { source: "/service-areas/tomball", destination: "/service-areas", permanent: true },
      { source: "/service-areas/conroe", destination: "/service-areas", permanent: true },
      { source: "/service-areas/league-city", destination: "/service-areas", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },

      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },

      {
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);