import { describe, expect, it } from "vitest";
import { GET, runtime } from "@/app/api/og/world-map/route";

describe("GET /api/og/world-map", () => {
  it("runs in nodejs runtime rather than multi-region edge", () => {
    expect(runtime).toBe("nodejs");
  });

  it("renders a landscape PNG card with local font files", async () => {
    const req = new Request(
      "https://www.faroway.ai/api/og/world-map?format=landscape",
      { headers: { "x-forwarded-for": "198.51.100.42" } },
    );
    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    const buf = new Uint8Array(await res.arrayBuffer());
    // PNG magic bytes: 89 50 4E 47
    expect(buf.byteLength).toBeGreaterThan(1000);
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
    expect(buf[2]).toBe(0x4e);
    expect(buf[3]).toBe(0x47);
  });
});
