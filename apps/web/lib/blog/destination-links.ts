import { destinationGuides } from "@/lib/destination-guides";

export interface DestinationRef {
  slug: string;
  name: string;
  country: string;
}

export interface BlogText {
  title: string;
  description?: string;
  tags?: readonly string[];
  content?: string;
}

export interface BlogDestinationMatch {
  slug: string;
  name: string;
  country: string;
  guideHref: string;
  plannerHref: string;
}

const NAME_BONUS = 16;
const MAX_LINKS = 3;

type Field = "tags" | "title" | "description" | "content";

const FIELD_WEIGHT: Record<Field, number> = {
  tags: 8,
  title: 4,
  description: 2,
  content: 1,
};

/** Same whole-phrase rules as highlight matching: punctuation and hyphens become spaces. */
function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsPhrase(haystack: string, phrase: string): boolean {
  const normalizedPhrase = normalize(phrase);
  if (!normalizedPhrase) return false;
  return ` ${normalize(haystack)} `.includes(` ${normalizedPhrase} `);
}

function fieldText(post: BlogText, field: Field): string {
  if (field === "tags") return (post.tags ?? []).join(" ");
  if (field === "title") return post.title;
  if (field === "description") return post.description ?? "";
  return post.content ?? "";
}

function scoreGuides(
  post: BlogText,
  guides: readonly DestinationRef[],
  fields: readonly Field[],
  uniqueCountries: ReadonlySet<string>,
): { guide: DestinationRef; score: number }[] {
  const scored: { guide: DestinationRef; score: number }[] = [];
  for (const guide of guides) {
    if (!guide.slug || !normalize(guide.name)) continue;
    let score = 0;
    const country = normalize(guide.country);
    for (const field of fields) {
      const text = fieldText(post, field);
      const weight = FIELD_WEIGHT[field];
      if (containsPhrase(text, guide.name)) {
        score += weight + NAME_BONUS;
      } else if (
        country &&
        uniqueCountries.has(country) &&
        containsPhrase(text, guide.country)
      ) {
        score += weight;
      }
    }
    if (score > 0) scored.push({ guide, score });
  }
  scored.sort(
    (a, b) => b.score - a.score || a.guide.name.localeCompare(b.guide.name),
  );
  return scored;
}

/**
 * Whole-word destination links for a blog post.
 * City names outrank countries. A country is used only when exactly one guide
 * has it, so "Kyoto, Japan" stays Kyoto and "Indian" does not match India.
 * Tags outrank the title, which outranks the description. Body text is used
 * only when it names a single destination and the title, description, and tags
 * name none.
 */
export function matchBlogDestinations(
  post: BlogText,
  guides: readonly DestinationRef[],
): BlogDestinationMatch[] {
  const countryCounts = new Map<string, number>();
  for (const guide of guides) {
    const country = normalize(guide.country);
    if (!country) continue;
    countryCounts.set(country, (countryCounts.get(country) ?? 0) + 1);
  }
  const uniqueCountries = new Set(
    [...countryCounts]
      .filter(([, count]) => count === 1)
      .map(([country]) => country),
  );

  const primary = scoreGuides(
    post,
    guides,
    ["tags", "title", "description"],
    uniqueCountries,
  );
  const fromContent =
    primary.length > 0
      ? []
      : scoreGuides(post, guides, ["content"], uniqueCountries);
  const chosen =
    primary.length > 0 ? primary : fromContent.length === 1 ? fromContent : [];

  return chosen.slice(0, MAX_LINKS).map(({ guide }) => ({
    slug: guide.slug,
    name: guide.name,
    country: guide.country,
    guideHref: `/destinations/${guide.slug}`,
    plannerHref: `/create?destination=${encodeURIComponent(guide.slug)}`,
  }));
}

export function matchPostDestinations(post: BlogText): BlogDestinationMatch[] {
  return matchBlogDestinations(post, destinationGuides);
}
