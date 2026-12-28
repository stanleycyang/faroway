import type { Metadata } from "next";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.faroway.ai";

const description =
  "Get help with Faroway’s Wallet X-Ray, 2027 points calculators, Bonus Radar alerts, affiliate disclosures, bookings, and privacy requests.";

export const metadata: Metadata = {
  title: "Support & FAQ — Faroway Help Center",
  description,
  alternates: { canonical: "/support" },
  openGraph: {
    title: "Support & FAQ — Faroway Help Center",
    description,
    type: "website",
    url: `${baseUrl}/support`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Support & FAQ — Faroway Help Center",
    description,
  },
};

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
