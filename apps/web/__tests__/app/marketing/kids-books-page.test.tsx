import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: ({
    fill: _fill,
    priority: _priority,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & {
    fill?: boolean;
    priority?: boolean;
  }) => React.createElement("img", { ...props, alt: props.alt ?? "" }),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/components/Header", () => ({
  Header: () => React.createElement("header", null, "Mock Header"),
}));

vi.mock("@/components/Footer", () => ({
  Footer: () => React.createElement("footer", null, "Mock Footer"),
}));

import KidsBooksPage from "@/app/(marketing)/kids-books/page";
import { KidsBookPromoCard } from "@/components/blog/KidsBookPromoCard";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Faroway Junior Explorer Kids Books page & blog embed", () => {
  it("renders the Paris Field Book showcase, free 3-page sample PDF link, and honest pre-LLC waitlist by default", () => {
    vi.stubEnv("NEXT_PUBLIC_KIDS_BOOK_PARIS_CHECKOUT_URL", "");
    const html = renderToStaticMarkup(<KidsBooksPage />);

    expect(html).toContain('id="main-content"');
    expect(html).toContain("Paris Field Book");
    expect(html).toContain("Gaspard the Friendly Gargoyle");
    expect(html).toContain("The Case of the Missing Golden Croissant");
    expect(html).toContain("Coloring Scene");
    expect(html).toContain("Paris Métro Maze");
    expect(html).toContain(
      'href="/downloads/faroway-paris-junior-explorer-sample.pdf"',
    );
    expect(html).toContain("Notify Me at Launch");
    expect(html).not.toContain('href="/create"');
    expect(html).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it("activates Lemon Squeezy checkout when NEXT_PUBLIC_KIDS_BOOK_PARIS_CHECKOUT_URL is allowlisted and rejects untrusted hosts", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_KIDS_BOOK_PARIS_CHECKOUT_URL",
      "https://faroway.lemonsqueezy.com/checkout/buy/paris-field-book",
    );
    const liveHtml = renderToStaticMarkup(<KidsBooksPage />);
    expect(liveHtml).toContain(
      'href="https://faroway.lemonsqueezy.com/checkout/buy/paris-field-book"',
    );
    expect(liveHtml).toContain("Get the Full 16-Page Paris PDF");

    vi.stubEnv(
      "NEXT_PUBLIC_KIDS_BOOK_PARIS_CHECKOUT_URL",
      "https://evil.example/steal",
    );
    const blockedHtml = renderToStaticMarkup(<KidsBooksPage />);
    expect(blockedHtml).not.toContain("evil.example");
    expect(blockedHtml).toContain("Notify Me at Launch");
  });

  it("renders KidsBookPromoCard with Paris-specific heading and free sample link", () => {
    const html = renderToStaticMarkup(<KidsBookPromoCard cityLabel="Paris" />);
    expect(html).toContain("Visiting Paris with kids?");
    expect(html).toContain(
      'href="/downloads/faroway-paris-junior-explorer-sample.pdf"',
    );
    expect(html).toContain('href="/kids-books"');
  });
});
