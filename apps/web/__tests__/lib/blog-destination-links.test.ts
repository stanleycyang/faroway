import { describe, expect, it } from "vitest";
import { destinationGuides } from "@/lib/destination-guides";
import {
  matchBlogDestinations,
  matchPostDestinations,
  type DestinationRef,
} from "@/lib/blog/destination-links";
import { buildBlogPostingJsonLd } from "@/lib/seo/blog-posting";

const guides: DestinationRef[] = [
  { slug: "tokyo", name: "Tokyo", country: "Japan" },
  { slug: "kyoto", name: "Kyoto", country: "Japan" },
  { slug: "jaipur", name: "Jaipur", country: "India" },
  { slug: "paris", name: "Paris", country: "France" },
  { slug: "chamonix", name: "Chamonix", country: "France" },
  { slug: "reykjavik", name: "Reykjavik", country: "Iceland" },
  { slug: "new-york", name: "New York", country: "USA" },
  { slug: "costa-rica", name: "Costa Rica", country: "Costa Rica" },
  { slug: "lisbon", name: "Lisbon", country: "Portugal" },
];

describe("matchBlogDestinations", () => {
  it("links a whole city name and not every city in that country", () => {
    const matches = matchBlogDestinations(
      { title: "Kyoto, Japan in spring" },
      guides,
    );
    expect(matches.map((match) => match.slug)).toEqual(["kyoto"]);
    expect(matches[0]).toMatchObject({
      guideHref: "/destinations/kyoto",
      plannerHref: "/create?destination=kyoto",
    });
  });

  it("does not match a destination inside a longer word", () => {
    expect(
      matchBlogDestinations(
        { title: "Indian street food", tags: ["parisian"] },
        guides,
      ),
    ).toEqual([]);
    expect(
      matchBlogDestinations({ title: "Parisian cafe culture" }, guides),
    ).toEqual([]);
  });

  it("uses a country only when one guide has that country", () => {
    expect(
      matchBlogDestinations({ title: "A week in India" }, guides).map(
        (match) => match.slug,
      ),
    ).toEqual(["jaipur"]);
    expect(
      matchBlogDestinations({ title: "Two weeks in Japan" }, guides),
    ).toEqual([]);
    expect(
      matchBlogDestinations(
        { title: "Driving Iceland's ring road" },
        guides,
      ).map((match) => match.slug),
    ).toEqual(["reykjavik"]);
  });

  it("keeps Paris when France also has another guide", () => {
    expect(
      matchBlogDestinations({ title: "Paris, France" }, guides).map(
        (match) => match.slug,
      ),
    ).toEqual(["paris"]);
  });

  it("lets a whole-word tag outrank the title", () => {
    expect(
      matchBlogDestinations(
        { title: "Tokyo in 48 hours", tags: ["kyoto"] },
        guides,
      ).map((match) => match.slug),
    ).toEqual(["kyoto", "tokyo"]);
  });

  it("matches hyphenated multi-word destination tags", () => {
    expect(
      matchBlogDestinations(
        { title: "Budget notes", tags: ["costa-rica", "new-york"] },
        guides,
      ).map((match) => match.slug),
    ).toEqual(["costa-rica", "new-york"]);
  });

  it("uses body text only when it names a single destination", () => {
    expect(
      matchBlogDestinations(
        {
          title: "Temples worth the train ride",
          content: "Spend the mornings in Kyoto and leave the rest open.",
        },
        guides,
      ).map((match) => match.slug),
    ).toEqual(["kyoto"]);
    expect(
      matchBlogDestinations(
        {
          title: "Two cities, one rail pass",
          content: "Start in Tokyo, then continue to Kyoto.",
        },
        guides,
      ),
    ).toEqual([]);
  });

  it("ignores extra cities that appear only in the body", () => {
    expect(
      matchBlogDestinations(
        {
          title: "A long weekend in Paris",
          content: "Some travelers compare it with Tokyo.",
        },
        guides,
      ).map((match) => match.slug),
    ).toEqual(["paris"]);
  });

  it("caps the linked destinations at three", () => {
    expect(
      matchBlogDestinations(
        { title: "Tokyo, Kyoto, Paris, Lisbon, and Reykjavik" },
        guides,
      ),
    ).toHaveLength(3);
  });
});

describe("matchPostDestinations", () => {
  it("uses the published guide catalog", () => {
    expect(destinationGuides.length).toBeGreaterThan(0);
    expect(
      matchPostDestinations({ title: "Kyoto, Japan in spring" }).map(
        (match) => match.slug,
      ),
    ).toEqual(["kyoto"]);
    expect(matchPostDestinations({ title: "Indian street food" })).toEqual([]);
  });
});

describe("buildBlogPostingJsonLd", () => {
  it("marks a post as a BlogPosting", () => {
    expect(
      buildBlogPostingJsonLd(
        {
          slug: "kyoto-in-spring",
          title: "Kyoto in spring",
          description: "A short Kyoto itinerary.",
          date: "2026-03-01",
          category: "Destinations",
          author: { name: "Faroway Team" },
        },
        "https://www.faroway.ai",
      ),
    ).toMatchObject({
      "@type": "BlogPosting",
      headline: "Kyoto in spring",
      mainEntityOfPage: {
        "@id": "https://www.faroway.ai/blog/kyoto-in-spring",
      },
    });
  });
});
