import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Legacy Trip Drafts",
  description:
    "Legacy trip planning workspace. Use Faroway's Travel Credit Card CFO and 2027 Free Hotel Nights Calculator on the homepage.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/calculator" },
};

export default function CreateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
