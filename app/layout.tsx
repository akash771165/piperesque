import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";

import "./globals.css";

import ClarityProvider from "@/components/providers/clarity";
import PhoneClickTracker from "@/components/providers/phone-tracker";
import MobileStickyCallBar from "@/components/seo/MobileStickyCallBar";
import { siteConfig } from "@/lib/config/site";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.website),
  title: {
    default: "Houston Plumbing Referrals and Guides | PipeResque",
    template: "%s | PipeResque",
  },
  description:
    "PipeResque shares plumbing information and connects Greater Houston visitors with independent service providers. Provider availability, credentials, and pricing vary.",
  applicationName: "PipeResque",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  keywords: [
    "Houston plumbing referrals",
    "burst pipe repair Houston TX",
    "slab leak detection Houston",
    "sewer line backup hydro jetting Houston",
    "water heater repair Houston TX",
    "tankless water heater installation Houston",
    "gas line leak repair Houston",
    "Houston plumbing cost guide",
  ],
  authors: [{ name: "PipeResque", url: siteConfig.website }],
  creator: "PipeResque",
  publisher: "PipeResque",
  category: "Home Services",
  alternates: {
    canonical: `${siteConfig.website}/`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${siteConfig.website}/`,
    siteName: "PipeResque",
    title: "Houston Plumbing Referrals and Guides | PipeResque",
    description:
      "PipeResque shares plumbing information and connects Greater Houston visitors with independent service providers. Provider availability, credentials, and pricing vary.",
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "PipeResque Houston Plumbing Referral Information",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Houston Plumbing Referrals and Guides | PipeResque",
    description:
      "PipeResque shares plumbing information and connects Greater Houston visitors with independent service providers. Provider availability, credentials, and pricing vary.",
    images: [siteConfig.ogImage],
  },
  icons: {
    icon: siteConfig.favicon,
    shortcut: siteConfig.favicon,
    apple: "/apple-touch-icon.png",
  },
  verification: {
    google: "cISOThami1OgkEXgEDJFCmELq48QtmnNTdu7V-Iovu4",
  },
  other: {
    "msvalidate.01": "77D823D2E3012D408AAC0B657D92FCB3",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaMeasurementId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "").trim();

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white text-slate-900 antialiased"
      >
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}', { send_page_view: true, ga4_property_id: '545324869' });`}
            </Script>
          </>
        )}

        {children}

        <MobileStickyCallBar />
        <PhoneClickTracker />
        <ClarityProvider />
      </body>
    </html>
  );
}
