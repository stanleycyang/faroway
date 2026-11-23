import { isValidDateOnly } from "@/lib/api/date-range";
import {
  buildTravelpayoutsLink,
  isTravelpayoutsConfigured,
} from "./travelpayouts";
import {
  envTrim,
  finalizeAffiliateLink,
  type AffiliateLinkResult,
} from "./types";

const IATA_RE = /^[A-Z]{3}$/;

// Primary IATA/city airport codes for all 42 curated destination guides plus major global hubs.
const CITY_IATA_MAP: Record<string, string> = {
  // 42 curated destination guides
  tokyo: "TYO",
  bali: "DPS",
  bangkok: "BKK",
  dubai: "DXB",
  paris: "PAR",
  barcelona: "BCN",
  santorini: "JTR",
  london: "LON",
  rome: "ROM",
  lisbon: "LIS",
  reykjavik: "KEF",
  "new york": "NYC",
  "new york city": "NYC",
  marrakech: "RAK",
  marrakesh: "RAK",
  "cape town": "CPT",
  singapore: "SIN",
  kyoto: "KIX",
  hanoi: "HAN",
  phuket: "HKT",
  seoul: "ICN",
  jaipur: "JAI",
  petra: "AMM",
  amsterdam: "AMS",
  istanbul: "IST",
  prague: "PRG",
  vienna: "VIE",
  dublin: "DUB",
  copenhagen: "CPH",
  interlaken: "ZRH",
  "amalfi coast": "NAP",
  amalfi: "NAP",
  ibiza: "IBZ",
  chamonix: "GVA",
  cancun: "CUN",
  "rio de janeiro": "GIG",
  "costa rica": "SJO",
  "buenos aires": "EZE",
  havana: "HAV",
  vancouver: "YVR",
  cairo: "CAI",
  zanzibar: "ZNZ",
  queenstown: "ZQN",
  maldives: "MLE",
  sydney: "SYD",
  // Major global hubs & popular destinations
  osaka: "KIX",
  "hong kong": "HKG",
  taipei: "TPE",
  "ho chi minh city": "SGN",
  "kuala lumpur": "KUL",
  mumbai: "BOM",
  "new delhi": "DEL",
  delhi: "DEL",
  doha: "DOH",
  "abu dhabi": "AUH",
  "tel aviv": "TLV",
  athens: "ATH",
  berlin: "BER",
  madrid: "MAD",
  milan: "MIL",
  venice: "VCE",
  florence: "FLR",
  naples: "NAP",
  edinburgh: "EDI",
  munich: "MUC",
  frankfurt: "FRA",
  zurich: "ZRH",
  geneva: "GVA",
  stockholm: "ARN",
  oslo: "OSL",
  brussels: "BRU",
  porto: "OPO",
  nice: "NCE",
  seville: "SVQ",
  dubrovnik: "DBV",
  split: "SPU",
  budapest: "BUD",
  krakow: "KRK",
  "san francisco": "SFO",
  "los angeles": "LAX",
  chicago: "ORD",
  miami: "MIA",
  "las vegas": "LAS",
  orlando: "MCO",
  seattle: "SEA",
  boston: "BOS",
  "washington dc": "WAS",
  washington: "WAS",
  denver: "DEN",
  atlanta: "ATL",
  dallas: "DFW",
  houston: "IAH",
  "san diego": "SAN",
  "new orleans": "MSY",
  austin: "AUS",
  nashville: "BNA",
  portland: "PDX",
  honolulu: "HNL",
  maui: "OGG",
  toronto: "YYZ",
  montreal: "YUL",
  calgary: "YYC",
  "mexico city": "MEX",
  tulum: "CUN",
  lima: "LIM",
  cusco: "CUZ",
  bogota: "BOG",
  medellin: "MDE",
  melbourne: "MEL",
  auckland: "AKL",
  perth: "PER",
  "san jose": "SJO",
};

const AMBIGUOUS_CITY_ALLOWED_QUALIFIER: Record<string, RegExp> = {
  paris: /\b(?:france|fr)\b/i,
  london: /\b(?:uk|england|united kingdom|gb)\b/i,
  rome: /\b(?:italy|italia|it)\b/i,
  athens: /\b(?:greece|gr)\b/i,
  venice: /\b(?:italy|italia|it)\b/i,
  florence: /\b(?:italy|italia|it)\b/i,
  dublin: /\b(?:ireland|ie)\b/i,
  melbourne: /\b(?:australia|vic|au)\b/i,
  naples: /\b(?:italy|italia|it)\b/i,
  perth: /\b(?:australia|wa|au)\b/i,
  portland: /\b(?:oregon|or|usa|us|united states)\b/i,
  lima: /\b(?:peru|pe)\b/i,
  "san jose": /\b(?:costa rica|cr)\b/i,
};

export function resolveFlightIataCode(
  airportOrCity?: string,
): string | undefined {
  const raw = airportOrCity?.trim();
  if (!raw) return undefined;

  const upper = raw.toUpperCase();
  if (IATA_RE.test(upper)) {
    return upper;
  }

  const parenMatch = /\(([A-Z]{3})\)/.exec(upper);
  if (parenMatch) {
    return parenMatch[1];
  }

  const normalized = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (Object.hasOwn(CITY_IATA_MAP, normalized)) {
    return CITY_IATA_MAP[normalized];
  }

  const parts = normalized
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const city = parts[0] ?? "";
  const qualifier = parts.slice(1).join(", ");
  if (city && Object.hasOwn(CITY_IATA_MAP, city)) {
    const allowedQualifier = AMBIGUOUS_CITY_ALLOWED_QUALIFIER[city];
    if (!allowedQualifier || !qualifier || allowedQualifier.test(qualifier)) {
      return CITY_IATA_MAP[city];
    }
  }

  return undefined;
}

function toYYMMDD(dateStr?: string): string | undefined {
  if (!dateStr || !isValidDateOnly(dateStr)) return undefined;
  return `${dateStr.slice(2, 4)}${dateStr.slice(5, 7)}${dateStr.slice(8, 10)}`;
}

function toDDMM(dateStr?: string): string | undefined {
  if (!dateStr || !isValidDateOnly(dateStr)) return undefined;
  return `${dateStr.slice(8, 10)}${dateStr.slice(5, 7)}`;
}

function validFlightDates(departureDate?: string, returnDate?: string) {
  const validOut =
    departureDate && isValidDateOnly(departureDate) ? departureDate : undefined;
  const validRet =
    returnDate && isValidDateOnly(returnDate) ? returnDate : undefined;
  if (validOut && validRet && validRet < validOut) {
    return { departureDate: validOut, returnDate: undefined };
  }
  return { departureDate: validOut, returnDate: validRet };
}

export interface FlightFallbackParams {
  originAirport?: string;
  originCity?: string;
  destinationAirport?: string;
  destinationCity?: string;
  departureDate?: string;
  returnDate?: string;
  adults?: number;
  cabinClass?: string;
  currency?: string;
  trackingId?: string;
}

export function buildSkyscannerFlightUrl(
  params: FlightFallbackParams,
): AffiliateLinkResult {
  const associateId = envTrim("SKYSCANNER_ASSOCIATE_ID");
  const origin =
    resolveFlightIataCode(params.originAirport) ??
    resolveFlightIataCode(params.originCity);
  const dest =
    resolveFlightIataCode(params.destinationAirport) ??
    resolveFlightIataCode(params.destinationCity);
  const { departureDate, returnDate } = validFlightDates(
    params.departureDate,
    params.returnDate,
  );
  const outYYMMDD = toYYMMDD(departureDate);
  const retYYMMDD = toYYMMDD(returnDate);
  const adults =
    typeof params.adults === "number" &&
    Number.isInteger(params.adults) &&
    params.adults >= 1
      ? Math.min(8, params.adults)
      : 1;

  let url: URL;
  if (dest) {
    const originSlug = origin ? origin.toLowerCase() : "anywhere";
    const destSlug = dest.toLowerCase();
    const path = outYYMMDD
      ? retYYMMDD
        ? `/transport/flights/${originSlug}/${destSlug}/${outYYMMDD}/${retYYMMDD}/`
        : `/transport/flights/${originSlug}/${destSlug}/${outYYMMDD}/`
      : `/transport/flights/${originSlug}/${destSlug}/`;
    url = new URL(path, "https://www.skyscanner.com");
    url.searchParams.set("adults", String(adults));
    if (params.cabinClass) {
      url.searchParams.set("cabinclass", params.cabinClass);
    }
    if (params.currency && /^[A-Z]{3}$/.test(params.currency)) {
      url.searchParams.set("currency", params.currency);
    }
  } else {
    url = new URL("https://www.skyscanner.com/flights");
  }

  if (associateId) {
    url.searchParams.set("associateid", associateId);
  }

  return finalizeAffiliateLink({
    partner: "skyscanner",
    label: "Compare flights on Skyscanner",
    vertical: "flights",
    url: url.toString(),
    configured: Boolean(associateId),
    isSearchFallback: true,
  });
}

export function buildAviasalesFlightUrl(
  params: FlightFallbackParams,
): AffiliateLinkResult {
  const origin =
    resolveFlightIataCode(params.originAirport) ??
    resolveFlightIataCode(params.originCity);
  const dest =
    resolveFlightIataCode(params.destinationAirport) ??
    resolveFlightIataCode(params.destinationCity);
  const { departureDate, returnDate } = validFlightDates(
    params.departureDate,
    params.returnDate,
  );
  const outDDMM = toDDMM(departureDate);
  const retDDMM = toDDMM(returnDate) ?? "";
  const adults =
    typeof params.adults === "number" &&
    Number.isInteger(params.adults) &&
    params.adults >= 1
      ? Math.min(9, params.adults)
      : 1;

  let targetUrl: string;
  if (origin && dest && outDDMM) {
    targetUrl = `https://www.aviasales.com/search/${origin}${outDDMM}${dest}${retDDMM}${adults}`;
  } else if (dest) {
    const avia = new URL("https://www.aviasales.com/");
    if (origin) avia.searchParams.set("origin_iata", origin);
    avia.searchParams.set("destination_iata", dest);
    if (departureDate) avia.searchParams.set("depart_date", departureDate);
    if (returnDate) avia.searchParams.set("return_date", returnDate);
    avia.searchParams.set("adults", String(adults));
    targetUrl = avia.toString();
  } else {
    targetUrl = "https://www.aviasales.com/";
  }

  if (isTravelpayoutsConfigured()) {
    return buildTravelpayoutsLink({
      targetUrl,
      programId: envTrim("TRAVELPAYOUTS_AVIASALES_PROGRAM_ID") ?? "4114",
      subId: params.trackingId,
      label: "Compare flights on Aviasales",
      vertical: "flights",
    });
  }

  return finalizeAffiliateLink({
    partner: "travelpayouts",
    label: "Compare flights on Aviasales",
    vertical: "flights",
    url: targetUrl,
    configured: false,
    isSearchFallback: true,
  });
}

export function buildFlightFallbackLinks(
  params: FlightFallbackParams,
): AffiliateLinkResult[] {
  const links = [
    buildSkyscannerFlightUrl(params),
    buildAviasalesFlightUrl(params),
  ].filter((link) => link.url !== null);

  // Configured affiliate links first
  return [
    ...links.filter((link) => link.configured),
    ...links.filter((link) => !link.configured),
  ];
}
