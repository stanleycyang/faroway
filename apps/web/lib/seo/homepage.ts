/**
 * Homepage document title, meta description, and H1.
 * "Free" matches the product: generating an itinerary requires a free account
 * and is not a paid planner. Timing stays "in minutes", which is the claim
 * the homepage already makes ("Usually a few minutes").
 */
export const HOMEPAGE_TITLE =
  "Faroway - Free AI Trip Planner | Plan Your Trip in Minutes";

export const HOMEPAGE_DESCRIPTION =
  "Faroway is a free AI trip planner that builds a personalized day-by-day itinerary in minutes, with places to stay, eat, and explore. A free account saves it.";

export const HOMEPAGE_H1_LEAD = "Your AI trip planner,";
export const HOMEPAGE_H1_TAIL = "planned around";
export const HOMEPAGE_H1_EMPHASIS = "your style";

export function homepageH1Text(): string {
  return `${HOMEPAGE_H1_LEAD} ${HOMEPAGE_H1_TAIL} ${HOMEPAGE_H1_EMPHASIS}`;
}
