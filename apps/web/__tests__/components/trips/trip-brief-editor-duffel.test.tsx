import React from "react";
import { act, create } from "react-test-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TripBriefEditor } from "@/components/trips/TripBriefEditor";

vi.mock("@/lib/trips/hotel-quotes", () => ({
  hotelSearchEnabled: () => false,
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("TripBriefEditor flight supplier ordering", () => {
  const baseTrip = {
    id: "trip-1",
    user_id: "user-1",
    destination: "Tokyo",
    start_date: "2026-11-01",
    end_date: "2026-11-05",
    travelers: 2,
    budget_tier: "moderate" as const,
    status: "completed" as const,
    vibes: ["culture"],
    preferences: {},
    created_at: "2026-10-01T00:00:00Z",
    updated_at: "2026-10-01T00:00:00Z",
    is_shared: false,
    share_token: null,
  };

  it("defaults to Duffel and hides LiteAPI in production unless explicitly enabled", async () => {
    const prev = process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED;
    delete process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED;
    let renderer!: ReturnType<typeof create>;
    try {
      await act(async () => {
        renderer = create(
          <TripBriefEditor
            trip={baseTrip}
            onReload={vi.fn()}
            onSaved={vi.fn()}
          />,
        );
      });

      const supplierSelect = renderer.root
        .findAllByType("select")
        .find((node) =>
          node
            .findAllByType("option")
            .some((opt) => opt.props.value === "duffel"),
        );

      expect(supplierSelect).toBeDefined();
      expect(supplierSelect!.props.value).toBe("duffel");

      const optionValues = supplierSelect!
        .findAllByType("option")
        .map((opt) => opt.props.value);
      expect(optionValues).toEqual(["duffel"]);
    } finally {
      if (prev === undefined) {
        delete process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED;
      } else {
        process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED = prev;
      }
      await act(async () => renderer?.unmount());
    }
  });

  it("places Duffel before LiteAPI when NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED=true", async () => {
    const prev = process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED;
    process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED = "true";
    let renderer!: ReturnType<typeof create>;
    try {
      await act(async () => {
        renderer = create(
          <TripBriefEditor
            trip={baseTrip}
            onReload={vi.fn()}
            onSaved={vi.fn()}
          />,
        );
      });

      const supplierSelect = renderer.root
        .findAllByType("select")
        .find((node) =>
          node
            .findAllByType("option")
            .some((opt) => opt.props.value === "duffel"),
        );

      expect(supplierSelect).toBeDefined();
      expect(supplierSelect!.props.value).toBe("duffel");

      const optionValues = supplierSelect!
        .findAllByType("option")
        .map((opt) => opt.props.value);
      expect(optionValues.indexOf("duffel")).toBeGreaterThanOrEqual(0);
      expect(optionValues.indexOf("liteapi")).toBeGreaterThan(
        optionValues.indexOf("duffel"),
      );
    } finally {
      if (prev === undefined) {
        delete process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED;
      } else {
        process.env.NEXT_PUBLIC_LITEAPI_FLIGHTS_ENABLED = prev;
      }
      await act(async () => renderer?.unmount());
    }
  });
});
