import { ViatorContentPolicy } from "@/components/trips/ViatorContentPolicy";
import { SkipToContent } from "@/components/SkipToContent";
import { isViatorContentEnabled } from "@/lib/affiliates/viator-policy";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

// Bundle fonts so production builds do not depend on Google Fonts URL formats.
const plusJakarta = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-plus-jakarta",
  display: "swap",
  weight: "300 800",
  style: "normal",
  fallback: ["system-ui", "arial"],
});

// Editorial serif for the world-map atlas. Full glyph coverage keeps diacritics in
// country names readable ("Côte d'Ivoire", "São Tomé"). Italic style is
// used by the magazine-cover hero numeral ("Forty-Three") on /tools/world-map.
const playfair = localFont({
  src: [
    {
      path: "./fonts/PlayfairDisplay-Variable.woff2",
      weight: "700 900",
      style: "normal",
    },
    {
      path: "./fonts/PlayfairDisplay-Italic-Variable.woff2",
      weight: "700 900",
      style: "italic",
    },
  ],
  variable: "--font-playfair",
  display: "swap",
  // Editorial headings are not the LCP text. Skip preloading both variable
  // files on every route so Plus Jakarta can paint first.
  preload: false,
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "serif"],
});

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.faroway.ai";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Faroway — Travel Credit Card CFO, Annual Fee Audit & Points Math",
    template: "%s | Faroway",
  },
  description:
    "Audit travel credit card annual fees, compare 2027 welcome bonuses, and calculate real free hotel nights — 100% free with zero bank logins.",
  keywords: [
    "travel credit card calculator",
    "annual fee audit",
    "hotel points calculator",
    "credit card welcome bonus tracker",
    "Hilton Honors credit card",
    "World of Hyatt points",
    "Chase Sapphire points",
    "Amex Platinum credits",
    "travel rewards math",
    "destination guides",
  ],
  authors: [{ name: "Faroway Team" }],
  creator: "Faroway",
  publisher: "Faroway",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: baseUrl,
    siteName: "Faroway",
    title: "Faroway — Travel Credit Card CFO & Points Math",
    description:
      "Audit credit card annual fees, track 2027 welcome bonus spikes, and model real free hotel nights with zero bank logins.",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "Faroway — Travel Credit Card CFO & Points Math",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Faroway — Travel Credit Card CFO & Points Math",
    description:
      "Audit annual fees, track 2027 bonus spikes, and model free hotel nights with deterministic math.",
    images: ["/api/og"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: baseUrl,
    types: {
      "application/rss+xml": `${baseUrl}/blog/feed.xml`,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  category: "travel",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F3" },
    { media: "(prefers-color-scheme: dark)", color: "#143D46" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

// JSON-LD Structured Data
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Faroway",
  url: baseUrl,
  logo: `${baseUrl}/icon.png`,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: "support@faroway.ai",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Faroway",
  url: baseUrl,
  description:
    "Independent travel credit card CFO, annual-fee auditor, and 2027 hotel points calculator",
};

const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Faroway Card CFO & Points Calculator",
  url: `${baseUrl}/calculator`,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        {/* Impact requires a value attribute, which React's meta typings omit. */}
        {process.env.IMPACT_SITE_VERIFICATION ? (
          <meta
            name="impact-site-verification"
            {...{ value: process.env.IMPACT_SITE_VERIFICATION }}
          />
        ) : null}
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareApplicationSchema),
          }}
        />
      </head>
      <body
        className={`${plusJakarta.variable} ${playfair.variable} font-sans antialiased`}
      >
        <SkipToContent />
        <ViatorContentPolicy enabled={isViatorContentEnabled()}>
          {children}
        </ViatorContentPolicy>
        {process.env.NODE_ENV === "production" &&
          process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}
