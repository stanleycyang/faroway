import { popularDestinations } from "@faroway/constants";
import { getAllGuides } from "@/lib/destination-guides";
import type { BlogPostMeta } from "@/lib/blog/types";
import type { CardTopic } from "@/lib/monetization/card-catalog";

export type AsiaCluster = "china" | "east_asia" | "se_asia";

export interface BlogMonetizationContext {
  destination?: string;
  country?: string;
  currency?: string;
  destinationLabel?: string;
  isFinancialContent: boolean;
  isFlightFocus: boolean;
  isHotelFocus: boolean;
  plannerHref: string;
  asiaCluster: AsiaCluster | null;
  cardTopic: CardTopic | null;
}

const ASIA_CITY_CATALOG: Array<{
  pattern: RegExp;
  city: string;
  country: string;
  currency: string;
  cluster: AsiaCluster;
}> = [
  // China / HK / Macau (top organic GSC cluster)
  {
    pattern: /\bshenzhen\b/i,
    city: "Shenzhen",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bqingdao\b/i,
    city: "Qingdao",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bxiamen\b/i,
    city: "Xiamen",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bkunming\b/i,
    city: "Kunming",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bsanya\b/i,
    city: "Sanya",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bhangzhou\b/i,
    city: "Hangzhou",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bguangzhou\b/i,
    city: "Guangzhou",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bsuzhou\b/i,
    city: "Suzhou",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bnanjing\b/i,
    city: "Nanjing",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bxi[' -]?an\b/i,
    city: "Xi'an",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bchengdu\b/i,
    city: "Chengdu",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bchongqing\b/i,
    city: "Chongqing",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bbeijing\b/i,
    city: "Beijing",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bshanghai\b/i,
    city: "Shanghai",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bguilin\b/i,
    city: "Guilin",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bharbin\b/i,
    city: "Harbin",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bzhangjiajie\b/i,
    city: "Zhangjiajie",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\byunnan\b/i,
    city: "Yunnan",
    country: "China",
    currency: "CNY",
    cluster: "china",
  },
  {
    pattern: /\bmacau\b/i,
    city: "Macau",
    country: "Macau",
    currency: "MOP",
    cluster: "china",
  },
  {
    pattern: /\bhong kong\b/i,
    city: "Hong Kong",
    country: "Hong Kong",
    currency: "HKD",
    cluster: "east_asia",
  },
  // Taiwan, Japan & Korea secondary destinations
  {
    pattern: /\borchid island\b/i,
    city: "Orchid Island",
    country: "Taiwan",
    currency: "TWD",
    cluster: "east_asia",
  },
  {
    pattern: /\btaitung\b/i,
    city: "Taitung",
    country: "Taiwan",
    currency: "TWD",
    cluster: "east_asia",
  },
  {
    pattern: /\bhualien\b/i,
    city: "Hualien",
    country: "Taiwan",
    currency: "TWD",
    cluster: "east_asia",
  },
  {
    pattern: /\btainan\b/i,
    city: "Tainan",
    country: "Taiwan",
    currency: "TWD",
    cluster: "east_asia",
  },
  {
    pattern: /\bkaohsiung\b/i,
    city: "Kaohsiung",
    country: "Taiwan",
    currency: "TWD",
    cluster: "east_asia",
  },
  {
    pattern: /\btaipei\b/i,
    city: "Taipei",
    country: "Taiwan",
    currency: "TWD",
    cluster: "east_asia",
  },
  {
    pattern: /\btaiwan\b/i,
    city: "Taiwan",
    country: "Taiwan",
    currency: "TWD",
    cluster: "east_asia",
  },
  {
    pattern: /\bizu peninsula\b/i,
    city: "Izu Peninsula",
    country: "Japan",
    currency: "JPY",
    cluster: "east_asia",
  },
  {
    pattern: /\btohoku\b/i,
    city: "Tohoku",
    country: "Japan",
    currency: "JPY",
    cluster: "east_asia",
  },
  {
    pattern: /\bkobe\b/i,
    city: "Kobe",
    country: "Japan",
    currency: "JPY",
    cluster: "east_asia",
  },
  {
    pattern: /\bkagoshima\b/i,
    city: "Kagoshima",
    country: "Japan",
    currency: "JPY",
    cluster: "east_asia",
  },
  {
    pattern: /\bkiso valley\b/i,
    city: "Kiso Valley",
    country: "Japan",
    currency: "JPY",
    cluster: "east_asia",
  },
  {
    pattern: /\baso kuju\b/i,
    city: "Aso Kuju",
    country: "Japan",
    currency: "JPY",
    cluster: "east_asia",
  },
  {
    pattern: /\bjapan alps\b/i,
    city: "Japan Alps",
    country: "Japan",
    currency: "JPY",
    cluster: "east_asia",
  },
  {
    pattern: /\bgwangju\b/i,
    city: "Gwangju",
    country: "South Korea",
    currency: "KRW",
    cluster: "east_asia",
  },
  {
    pattern: /\bbusan\b/i,
    city: "Busan",
    country: "South Korea",
    currency: "KRW",
    cluster: "east_asia",
  },
  {
    pattern: /\bjeju\b/i,
    city: "Jeju",
    country: "South Korea",
    currency: "KRW",
    cluster: "east_asia",
  },
  // Southeast Asia secondary winners
  {
    pattern: /\brailay\b/i,
    city: "Railay Beach",
    country: "Thailand",
    currency: "THB",
    cluster: "se_asia",
  },
  {
    pattern: /\bkoh samet\b/i,
    city: "Koh Samet",
    country: "Thailand",
    currency: "THB",
    cluster: "se_asia",
  },
  {
    pattern: /\bkhao sok\b/i,
    city: "Khao Sok",
    country: "Thailand",
    currency: "THB",
    cluster: "se_asia",
  },
  {
    pattern: /\bkoh kood\b/i,
    city: "Koh Kood",
    country: "Thailand",
    currency: "THB",
    cluster: "se_asia",
  },
  {
    pattern: /\bluang prabang\b/i,
    city: "Luang Prabang",
    country: "Laos",
    currency: "LAK",
    cluster: "se_asia",
  },
  {
    pattern: /\bvang vieng\b/i,
    city: "Vang Vieng",
    country: "Laos",
    currency: "LAK",
    cluster: "se_asia",
  },
  {
    pattern: /\bpakse\b/i,
    city: "Pakse",
    country: "Laos",
    currency: "LAK",
    cluster: "se_asia",
  },
  {
    pattern: /\bvientiane\b/i,
    city: "Vientiane",
    country: "Laos",
    currency: "LAK",
    cluster: "se_asia",
  },
  {
    pattern: /\bthakhek\b/i,
    city: "Thakhek",
    country: "Laos",
    currency: "LAK",
    cluster: "se_asia",
  },
  {
    pattern: /\bda lat\b/i,
    city: "Da Lat",
    country: "Vietnam",
    currency: "VND",
    cluster: "se_asia",
  },
  {
    pattern: /\bmelaka\b|\bmalacca\b/i,
    city: "Melaka",
    country: "Malaysia",
    currency: "MYR",
    cluster: "se_asia",
  },
];

function inferAsiaClusterFromCountry(country?: string): AsiaCluster | null {
  if (!country) return null;
  const c = country.toLowerCase();
  if (c === "china" || c === "macau") return "china";
  if (
    ["taiwan", "japan", "south korea", "korea", "hong kong"].some((k) =>
      c.includes(k),
    )
  ) {
    return "east_asia";
  }
  if (
    [
      "thailand",
      "vietnam",
      "laos",
      "cambodia",
      "indonesia",
      "malaysia",
      "singapore",
      "philippines",
    ].some((k) => c.includes(k))
  ) {
    return "se_asia";
  }
  return null;
}

function detectCardTopic(haystack: string): CardTopic | null {
  const hasCardOrPointsSignal =
    /\b(?:credit cards?|hilton honors|marriott bonvoy|world of hyatt|(?:hyatt|hilton|marriott)\s+points?|amex|american express|chase sapphire|chase ink|delta skymiles|hotel loyalty|free hotel (?:rooms?|stays?|nights?)|award flights?|transfer partners?|annual fee|reward points|travel points|airline miles|points?\s+redemptions?|welcome bonus|credit score|manufactured spending)\b/i.test(
      haystack,
    );
  if (!hasCardOrPointsSignal) return null;
  if (
    /\bhilton honors\b|\bhilton\b.*\b(?:card|points?|loyalty|night)\b/i.test(
      haystack,
    )
  )
    return "hilton";
  if (
    /\b(?:marriott bonvoy|bonvoy)\b|\bmarriott\b.*\bpoints?\b/i.test(haystack)
  )
    return "marriott";
  if (
    /\bworld of hyatt\b|\bhyatt\b.*\b(?:card|points?|redemptions?|loyalty)\b/i.test(
      haystack,
    )
  )
    return "hyatt";
  if (/\b(?:delta skymiles|skymiles)\b/i.test(haystack)) return "delta";
  if (
    /\b(?:amex|american express|membership rewards|fine hotels)\b/i.test(
      haystack,
    )
  )
    return "amex";
  if (/\b(?:chase|sapphire|ultimate rewards)\b/i.test(haystack)) return "chase";
  if (/\b(?:hotel loyalty|free hotel|hotel stays|free night)\b/i.test(haystack))
    return "hotel_loyalty";
  return "general_cards";
}

const REGION_FALLBACKS: Array<{
  pattern: RegExp;
  destination: string;
  country: string;
  currency?: string;
}> = [
  {
    pattern: /\bsoutheast asia\b/i,
    destination: "Bangkok, Thailand",
    country: "Thailand",
    currency: "THB",
  },
  {
    pattern: /\beurope\b/i,
    destination: "Paris, France",
    country: "France",
    currency: "EUR",
  },
  {
    pattern: /\bjapan\b/i,
    destination: "Tokyo, Japan",
    country: "Japan",
    currency: "JPY",
  },
  {
    pattern: /\bthailand\b/i,
    destination: "Bangkok, Thailand",
    country: "Thailand",
    currency: "THB",
  },
  {
    pattern: /\bitaly\b/i,
    destination: "Rome, Italy",
    country: "Italy",
    currency: "EUR",
  },
  {
    pattern: /\bfrance\b/i,
    destination: "Paris, France",
    country: "France",
    currency: "EUR",
  },
  {
    pattern: /\bspain\b/i,
    destination: "Barcelona, Spain",
    country: "Spain",
    currency: "EUR",
  },
  {
    pattern: /\bgreece\b/i,
    destination: "Santorini, Greece",
    country: "Greece",
    currency: "EUR",
  },
  {
    pattern: /\bindonesia\b/i,
    destination: "Bali, Indonesia",
    country: "Indonesia",
    currency: "IDR",
  },
  {
    pattern: /\bportugal\b/i,
    destination: "Lisbon, Portugal",
    country: "Portugal",
    currency: "EUR",
  },
  {
    pattern: /\biceland\b/i,
    destination: "Reykjavik, Iceland",
    country: "Iceland",
    currency: "ISK",
  },
  {
    pattern: /\bchina\b/i,
    destination: "China",
    country: "China",
    currency: "CNY",
  },
];

function formatCityCountry(city: string, country: string): string {
  const cleanCity = city.trim();
  const cleanCountry = country.trim();
  return cleanCity.toLowerCase() === cleanCountry.toLowerCase()
    ? cleanCountry
    : `${cleanCity}, ${cleanCountry}`;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsWholeTerm(haystack: string, needle: string): boolean {
  const clean = needle.trim();
  if (!clean) return false;
  const re = new RegExp(`\\b${escapeRegex(clean)}\\b`, "i");
  return re.test(haystack);
}

export function extractBlogMonetizationContext(
  post: Pick<
    BlogPostMeta,
    "slug" | "title" | "description" | "category" | "tags"
  >,
): BlogMonetizationContext {
  const categorySlug = post.category.toLowerCase().replace(/\s+/g, "-");
  const isFinancialContent =
    categorySlug === "money" ||
    post.tags.some((tag) => /credit|finance|bank|rewards/i.test(tag));

  const primaryHaystack = [
    post.slug.replace(/-/g, " "),
    post.title,
    post.tags.join(" "),
  ].join(" ");
  const haystack = `${primaryHaystack} ${post.description}`;

  const isFlightFocus = /\b(flight|flights|airfare|airline|airport)\b/i.test(
    haystack,
  );
  const isHotelFocus =
    /\b(hotel|hotels|stay|stays|hostel|resort|ryokan)\b/i.test(haystack);
  // Scope card-topic detection to slug, title, and tags so payment/destination guides
  // mentioning "link a credit card" in meta descriptions stay destination-focused.
  const cardTopic = detectCardTopic(primaryHaystack);

  // 0. Check high-performing China, Taiwan, East Asia & SE Asia catalog first
  //    (prefer slug/title/tags over body description so transit notes don't override the main city)
  for (const searchText of [primaryHaystack, haystack]) {
    for (const entry of ASIA_CITY_CATALOG) {
      if (entry.pattern.test(searchText)) {
        return {
          destination:
            entry.city === entry.country
              ? entry.country
              : `${entry.city}, ${entry.country}`,
          country: entry.country,
          currency: entry.currency,
          destinationLabel: entry.city,
          isFinancialContent,
          isFlightFocus,
          isHotelFocus,
          plannerHref: `/create?destination=${encodeURIComponent(entry.city)}`,
          asiaCluster: entry.cluster,
          cardTopic,
        };
      }
    }

    // 1. Check curated 42 destination guides (city name)
    const guides = getAllGuides();
    for (const guide of guides) {
      if (containsWholeTerm(searchText, guide.name)) {
        const currencyMatch = guide.quickFacts.currency.match(/\b([A-Z]{3})\b/);
        return {
          destination: formatCityCountry(guide.name, guide.country),
          country: guide.country,
          currency: currencyMatch?.[1],
          destinationLabel: guide.name,
          isFinancialContent,
          isFlightFocus,
          isHotelFocus,
          plannerHref: `/create?destination=${encodeURIComponent(guide.name)}`,
          asiaCluster: inferAsiaClusterFromCountry(guide.country),
          cardTopic,
        };
      }
    }
  }

  // 2. Check popularDestinations
  for (const dest of popularDestinations) {
    if (
      containsWholeTerm(haystack, dest.name) ||
      containsWholeTerm(haystack, dest.country)
    ) {
      return {
        destination: formatCityCountry(dest.name, dest.country),
        country: dest.country,
        currency: dest.currency,
        destinationLabel: dest.name,
        isFinancialContent,
        isFlightFocus,
        isHotelFocus,
        plannerHref: `/create?destination=${encodeURIComponent(dest.name)}`,
        asiaCluster: inferAsiaClusterFromCountry(dest.country),
        cardTopic,
      };
    }
  }

  // 3. Check country names from guides
  const guides = getAllGuides();
  for (const guide of guides) {
    if (containsWholeTerm(haystack, guide.country)) {
      const currencyMatch = guide.quickFacts.currency.match(/\b([A-Z]{3})\b/);
      return {
        destination: formatCityCountry(guide.name, guide.country),
        country: guide.country,
        currency: currencyMatch?.[1],
        destinationLabel: guide.country,
        isFinancialContent,
        isFlightFocus,
        isHotelFocus,
        plannerHref: `/create?destination=${encodeURIComponent(guide.name)}`,
        asiaCluster: inferAsiaClusterFromCountry(guide.country),
        cardTopic,
      };
    }
  }

  // 4. Regional fallbacks
  for (const region of REGION_FALLBACKS) {
    if (region.pattern.test(haystack)) {
      return {
        destination: region.destination,
        country: region.country,
        currency: region.currency,
        destinationLabel: region.destination.split(",")[0],
        isFinancialContent,
        isFlightFocus,
        isHotelFocus,
        plannerHref: `/create?destination=${encodeURIComponent(region.destination)}`,
        asiaCluster: inferAsiaClusterFromCountry(region.country),
        cardTopic,
      };
    }
  }

  return {
    isFinancialContent,
    isFlightFocus,
    isHotelFocus,
    plannerHref: "/create",
    asiaCluster: null,
    cardTopic,
  };
}
