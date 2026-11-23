import React from "react";
import { act, create } from "react-test-renderer";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BookingsSheet,
  buildTripBookingItems,
} from "@/components/trips/BookingsSheet";
import { TripCheckout } from "@/components/trips/TripCheckout";
import {
  CheckoutContext,
  useTripCheckout,
} from "@/components/trips/TripCheckoutContext";
import { AffiliateTrackingProvider } from "@/components/affiliates/AffiliateTrackingContext";
import {
  buildClientOpenTableSearchUrl,
  parameterizeHotelUrl,
  patchAffiliateTravelers,
} from "@/components/affiliates/partner-url-helpers";
import { RestaurantCard } from "@/components/trips/ActivityCard";
import { FeaturedHotelCard } from "@/components/trips/FeaturedHotelCard";
import { TripCopilotBar } from "@/components/trips/TripCopilotBar";
import { AuthPageFrame } from "@/components/auth/AuthPageFrame";
import NotFound from "@/app/not-found";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) =>
    React.createElement("img", { ...props, alt: props.alt ?? "" }),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) =>
    React.createElement("a", { href, ...rest }, children),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}));

function installMockDocument() {
  const body = { style: { overflow: "" } };
  const doc = {
    body,
    activeElement: null,
  };
  const listeners = new Map<string, Set<(e: KeyboardEvent) => void>>();
  const win = {
    addEventListener: (type: string, fn: (e: KeyboardEvent) => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener: (type: string, fn: (e: KeyboardEvent) => void) => {
      listeners.get(type)?.delete(fn);
    },
  };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", win);
  return { body };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Modal scroll lock restoration (#8 P0-1)", () => {
  it("restores document.body.style.overflow after BookingsSheet closes", async () => {
    const { body } = installMockDocument();
    let renderer!: ReturnType<typeof create>;
    try {
      await act(async () => {
        renderer = create(
          <BookingsSheet
            open={true}
            onClose={vi.fn()}
            destination="Kyoto"
            items={[]}
          />,
        );
      });
      expect(body.style.overflow).toBe("hidden");

      await act(async () => {
        renderer.update(
          <BookingsSheet
            open={false}
            onClose={vi.fn()}
            destination="Kyoto"
            items={[]}
          />,
        );
      });
      expect(body.style.overflow).toBe("");
    } finally {
      await act(async () => renderer?.unmount());
    }
  });

  it("restores document.body.style.overflow after TripCheckout closes", async () => {
    const { body } = installMockDocument();

    function Launcher() {
      const checkout = useTripCheckout();
      return (
        <button
          type="button"
          onClick={() =>
            checkout?.review({
              id: "hotel-1",
              name: "Park Hyatt Kyoto",
              date: "2099-05-01",
              mode: "partner_click",
              itemType: "hotel",
              partner: "stay22",
              partnerLabel: "Stay22",
              affiliateUrl: "https://www.stay22.com/allez/roam?address=Kyoto",
            })
          }
        >
          Open checkout
        </button>
      );
    }

    let renderer!: ReturnType<typeof create>;
    try {
      await act(async () => {
        renderer = create(
          <TripCheckout mode="shared" travelers={2}>
            <Launcher />
          </TripCheckout>,
        );
      });
      expect(body.style.overflow).toBe("");

      const openBtn = renderer.root
        .findAllByType("button")
        .find((b) => b.children.includes("Open checkout"))!;
      await act(async () => {
        openBtn.props.onClick();
      });
      expect(body.style.overflow).toBe("hidden");

      const closeBtn = renderer.root
        .findAllByType("button")
        .find((b) => b.props["aria-label"] === "Close checkout review")!;
      await act(async () => {
        closeBtn.props.onClick();
      });
      expect(body.style.overflow).toBe("");
    } finally {
      await act(async () => renderer?.unmount());
    }
  });
});

describe("Partner URL parameterization & OpenTable attribution (#7 P1-1, P1-5, P2)", () => {
  it("injects hotel name into Stay22, Booking, Expedia, and Hostelworld URLs", () => {
    const stay22 = parameterizeHotelUrl(
      "https://www.stay22.com/allez/roam?aid=faroway&address=Tokyo",
      "Park Hyatt Tokyo",
      "Tokyo",
    );
    expect(stay22?.url).toContain("address=Park+Hyatt+Tokyo%2C+Tokyo");
    expect(stay22?.url).toContain("aid=faroway");

    const booking = parameterizeHotelUrl(
      "https://www.booking.com/searchresults.html?ss=Tokyo&aid=123",
      "Hotel Gracery",
      "Tokyo",
    );
    expect(booking?.url).toContain("ss=Hotel+Gracery+Tokyo");
    expect(booking?.url).toContain("aid=123");

    const expedia = parameterizeHotelUrl(
      "https://www.expedia.com/Hotel-Search?destination=Tokyo&affcid=xyz",
      "Aman Tokyo",
      "Tokyo",
    );
    expect(expedia?.url).toContain("destination=Aman+Tokyo%2C+Tokyo");
    expect(expedia?.url).toContain("affcid=xyz");

    const hostelworld = parameterizeHotelUrl(
      "https://www.hostelworld.com/s?q=Tokyo&number_of_guests=2",
      "K's House",
      "Tokyo",
    );
    expect(hostelworld?.url).toContain("q=K%27s+House+Tokyo");
    expect(hostelworld?.url).toContain("number_of_guests=2");
  });

  it("builds OpenTable search URLs with aid, covers, and dateTime", () => {
    const url = buildClientOpenTableSearchUrl({
      restaurantName: "Sukiyabashi Jiro",
      destination: "Tokyo",
      date: "2099-05-02",
      partySize: 4,
      affiliateId: "ot_faroway_123",
    });
    expect(url).toBeDefined();
    const parsed = new URL(url!);
    expect(parsed.searchParams.get("term")).toBe("Sukiyabashi Jiro Tokyo");
    expect(parsed.searchParams.get("covers")).toBe("4");
    expect(parsed.searchParams.get("dateTime")).toBe("2099-05-02T19:00");
    expect(parsed.searchParams.get("aid")).toBe("ot_faroway_123");
  });

  it("patches traveler counts on hotel and flight affiliate URLs", () => {
    expect(
      patchAffiliateTravelers(
        "https://www.booking.com/searchresults.html?ss=Tokyo&group_adults=2",
        5,
      ),
    ).toContain("group_adults=5");
    expect(
      patchAffiliateTravelers(
        "https://www.hostelworld.com/s?q=Tokyo&number_of_guests=2",
        3,
      ),
    ).toContain("number_of_guests=3");
    expect(
      patchAffiliateTravelers(
        "https://www.stay22.com/allez/roam?address=Tokyo&adults=2",
        4,
      ),
    ).toContain("adults=4");
  });

  it("uses View dining CTA when BookingsSheet falls back from unallowlisted reservationUrl to TripAdvisor", () => {
    const items = buildTripBookingItems({
      days: [
        {
          dayNumber: 1,
          date: "2099-05-01",
          title: "Day 1",
          summary: "",
          tips: [],
          morning: { activities: [], meals: [] },
          afternoon: { activities: [], meals: [] },
          evening: {
            activities: [],
            meals: [
              {
                id: "meal-1",
                name: "Narisawa",
                description: "Fine dining",
                mealType: "dinner",
                cuisineType: ["Japanese"],
                priceLevel: 4,
                estimatedCost: {
                  amount: 180,
                  currency: "USD",
                  perPerson: true,
                },
                dietaryOptions: [],
                vibeMatch: { matchedVibes: ["foodie"], reasoning: "Top pick" },
                location: { name: "Minato", address: "Minato, Tokyo" },
                reservationInfo: {
                  recommended: true,
                  url: "https://example-unallowlisted.test/book",
                },
                tripadvisorUrl:
                  "https://www.tripadvisor.com/Restaurant_Review-g1066451-d123-Reviews-Narisawa.html",
              },
            ],
          },
        },
      ],
    });
    expect(items).toHaveLength(1);
    expect(items[0].partner).toBe("tripadvisor");
    expect(items[0].ctaLabel).toBe("View dining");
  });

  it("wires openTableAid, covers, and dateTime in RestaurantCard fallback", () => {
    const reviewSpy = vi.fn();
    let renderer!: ReturnType<typeof create>;
    try {
      act(() => {
        renderer = create(
          <CheckoutContext.Provider
            value={{
              enabled: true,
              partnerEnabled: true,
              mode: "owner",
              review: reviewSpy,
            }}
          >
            <AffiliateTrackingProvider
              value={{
                destination: "Tokyo",
                startDate: "2099-05-01",
                endDate: "2099-05-05",
                travelers: 3,
                source: "itinerary",
                openTableAid: "ot_test_99",
              }}
            >
              <RestaurantCard
                date="2099-05-02"
                restaurant={{
                  id: "rest-1",
                  name: "Den",
                  description: "Modern kaiseki",
                  mealType: "dinner",
                  cuisineType: ["Japanese"],
                  priceLevel: 4,
                  estimatedCost: {
                    amount: 150,
                    currency: "USD",
                    perPerson: true,
                  },
                  dietaryOptions: [],
                  vibeMatch: {
                    matchedVibes: ["foodie"],
                    reasoning: "Top pick",
                  },
                  location: { name: "Shibuya", address: "Jingumae" },
                  reservationInfo: {
                    recommended: true,
                    url: "https://not-allowed.example/table",
                  },
                }}
              />
            </AffiliateTrackingProvider>
          </CheckoutContext.Provider>,
        );
      });
      const openTableBtn = renderer.root
        .findAllByType("button")
        .find((b) =>
          b
            .findAllByType("span")
            .some((s) => s.children.includes("Find a table on OpenTable")),
        );
      expect(openTableBtn).toBeDefined();
      act(() => {
        openTableBtn!.props.onClick({
          currentTarget: { focus: vi.fn() },
        });
      });
      expect(reviewSpy).toHaveBeenCalledTimes(1);
      const url = new URL(reviewSpy.mock.calls[0][0].affiliateUrl);
      expect(url.searchParams.get("aid")).toBe("ot_test_99");
      expect(url.searchParams.get("covers")).toBe("3");
      expect(url.searchParams.get("dateTime")).toBe("2099-05-02T19:00");
    } finally {
      act(() => renderer?.unmount());
    }
  });

  it("falls back to hotel-parameterized context link when hotel.affiliateUrl is unallowlisted", () => {
    const html = renderToStaticMarkup(
      <AffiliateTrackingProvider
        value={{
          destination: "Tokyo",
          startDate: "2099-05-01",
          endDate: "2099-05-05",
          travelers: 2,
          source: "itinerary",
          hotelPartnerLinks: {
            primary: {
              partner: "stay22",
              label: "Compare stays on Stay22",
              vertical: "hotels",
              url: "https://www.stay22.com/allez/roam?aid=fw&address=Tokyo",
              configured: true,
              isSearchFallback: true,
              disclosure: "We may earn a commission at no extra cost to you.",
            },
            alternatives: [],
          },
        }}
      >
        <FeaturedHotelCard
          hotel={{
            id: "hotel-9",
            name: "Hoshinoya Tokyo",
            affiliateUrl: "https://unallowlisted-direct-hotel.example/book",
          }}
        />
      </AffiliateTrackingProvider>,
    );
    expect(html).toContain("Compare stays on Stay22");
    expect(html).not.toContain("Hotel checkout is not available");
  });
});

describe("Accessibility & WCAG AA regressions (#8 P1-1, P1-3, P1-5)", () => {
  it("renders main landmark and WCAG AA primary-700 button in NotFound", () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toContain("<main");
    expect(html).toContain("bg-primary-700");
    expect(html).toContain("font-editorial");
    expect(html).not.toContain("bg-primary ");
  });

  it("renders main landmark in AuthPageFrame", () => {
    const html = renderToStaticMarkup(
      <AuthPageFrame
        title="Sign in"
        subtitle="Welcome back"
        action="signing in"
      >
        <div>Form</div>
      </AuthPageFrame>,
    );
    expect(html).toContain('<main id="main-content"');
  });

  it("provides aria-label on TripCopilotBar submit button for mobile viewports", () => {
    const html = renderToStaticMarkup(
      <TripCopilotBar
        tripId="trip-1"
        destination="Tokyo"
        itinerary={{
          tripId: "trip-1",
          destination: "Tokyo",
          startDate: "2099-05-01",
          endDate: "2099-05-05",
          overview: "Test trip",
          days: [],
          totalEstimatedCost: { amount: 0, currency: "USD" },
          generatedAt: "2099-04-01T00:00:00Z",
        }}
        activeDayNumber={1}
        onItineraryUpdated={vi.fn()}
      />,
    );
    expect(html).toContain('aria-label="Apply trip update"');
  });
});
