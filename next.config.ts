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
      // 1. Suburb & area cannibalization consolidation -> canonical city/suburb winners (HTTP 301)
      { source: "/areas/cypress", destination: "/service-areas/cypress", statusCode: 301 },
      { source: "/location/cypress", destination: "/service-areas/cypress", statusCode: 301 },
      { source: "/areas/spring", destination: "/location/spring/drain-cleaning", statusCode: 301 },
      { source: "/service-areas/spring", destination: "/location/spring/drain-cleaning", statusCode: 301 },
      { source: "/location/spring", destination: "/location/spring/drain-cleaning", statusCode: 301 },

      // Consolidate remaining /areas/:slug pages that have canonical /service-areas/:slug equivalents
      { source: "/areas/katy", destination: "/service-areas/katy", statusCode: 301 },
      { source: "/areas/sugar-land", destination: "/service-areas/sugar-land", statusCode: 301 },
      { source: "/areas/pearland", destination: "/service-areas/pearland", statusCode: 301 },
      { source: "/areas/pasadena", destination: "/service-areas/pasadena", statusCode: 301 },
      { source: "/areas/the-heights", destination: "/service-areas/the-heights", statusCode: 301 },
      { source: "/areas/bellaire", destination: "/service-areas/bellaire", statusCode: 301 },
      { source: "/areas/humble", destination: "/service-areas/humble", statusCode: 301 },
      { source: "/areas/baytown", destination: "/service-areas/baytown", statusCode: 301 },

      // 2. Core Houston service cannibalization consolidation -> canonical /services/* winners (HTTP 301)
      { source: "/services/24-7-emergency-plumber", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/location/houston/emergency-plumbing", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/location/houston", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/location/houston/sewer-line-repair", destination: "/services/sewer-line-repair", statusCode: 301 },
      { source: "/location/houston/water-heater-repair", destination: "/services/water-heater-repair", statusCode: 301 },
      { source: "/services/slab-leak-detection", destination: "/services/slab-leak-repair", statusCode: 301 },

      // 3. Individual location hub pages -> service/location winners
      { source: "/location/katy", destination: "/service-areas/katy", statusCode: 301 },
      { source: "/location/sugar-land", destination: "/service-areas/sugar-land", statusCode: 301 },
      { source: "/location/pearland", destination: "/service-areas/pearland", statusCode: 301 },
      { source: "/location/pasadena", destination: "/service-areas/pasadena", statusCode: 301 },
      { source: "/location/richmond", destination: "/service-areas/richmond", statusCode: 301 },
      { source: "/location/missouri-city", destination: "/service-areas/missouri-city", statusCode: 301 },
      { source: "/location/the-woodlands", destination: "/service-areas/the-woodlands", statusCode: 301 },
      { source: "/location/tomball", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/location/conroe", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/location/league-city", destination: "/services/emergency-plumbing", statusCode: 301 },

      // 4. Duplicate & overlapping emergency blog posts -> single canonical guide / service hub (HTTP 301)
      { source: "/blog/24-hour-plumber-houston-tx", destination: "/blog/emergency-plumber-near-me-houston", statusCode: 301 },
      { source: "/blog/24-hour-emergency-plumber-houston", destination: "/blog/emergency-plumber-near-me-houston", statusCode: 301 },
      { source: "/blog/best-plumber-houston-tx", destination: "/services/emergency-plumbing", statusCode: 301 },

      // 5. Deleted low-priority blog posts -> most relevant service pages
      { source: "/blog/faucet-repair-houston-tx", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/blog/garbage-disposal-repair-houston-tx", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/blog/toilet-repair-houston-tx", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/blog/shower-repair-houston-tx", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/blog/bathtub-repair-houston-tx", destination: "/services/emergency-plumbing", statusCode: 301 },
      { source: "/blog/gas-line-repair-houston-tx", destination: "/services/pipe-repair", statusCode: 301 },
      { source: "/blog/commercial-plumbing-houston-tx", destination: "/about", statusCode: 301 },
      { source: "/blog/emergency-drain-cleaning-houston-tx", destination: "/blog/emergency-drain-cleaning-houston", statusCode: 301 },
      { source: "/blog/burst-pipe-repair-houston", destination: "/blog/burst-pipe-repair-houston-tx", statusCode: 301 },

      // 6. Service area city pages for deleted cities
      { source: "/service-areas/tomball", destination: "/service-areas", statusCode: 301 },
      { source: "/service-areas/conroe", destination: "/service-areas", statusCode: 301 },
      { source: "/service-areas/league-city", destination: "/service-areas", statusCode: 301 },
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