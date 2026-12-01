import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dir, "../..");

function listTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listTsFiles(full));
    } else if (
      entry.isFile() &&
      /\.tsx?$/.test(entry.name) &&
      !entry.name.includes(".test.")
    ) {
      results.push(full);
    }
  }
  return results;
}

function extractEnvVarNames(source: string): string[] {
  const names = new Set<string>();
  const patterns = [
    /\bprocess\.env\.([A-Z][A-Z0-9_]+)\b/g,
    /\bprocess\.env\[\s*["']([A-Z][A-Z0-9_]+)["']\s*\]/g,
    /\b(?:envTrim|envFlag|getEnvNumber)\(\s*["']([A-Z][A-Z0-9_]+)["']/g,
    /["']([A-Z][A-Z0-9_]*_WEBHOOK_SECRET)["']/g,
  ];

  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      if (match[1]) {
        names.add(match[1]);
      }
    }
  }

  return [...names];
}

// Runtime/platform built-ins injected automatically by Node.js / Vercel / Next.js.
const IGNORED_RUNTIME_ENV_VARS = new Set([
  "NODE_ENV",
  "VERCEL",
  "NEXT_PHASE",
  "NEXT_RUNTIME",
]);

describe("turbo.json tasks.build.env affiliate & SSG coverage", () => {
  const turboJson = JSON.parse(
    readFileSync(path.join(REPO_ROOT, "turbo.json"), "utf8"),
  ) as {
    tasks?: { build?: { env?: string[] } };
  };
  const buildEnv = turboJson.tasks?.build?.env ?? [];
  const buildEnvSet = new Set(buildEnv);

  test("contains no duplicate entries in tasks.build.env", () => {
    expect(buildEnv.length).toBe(buildEnvSet.size);
  });

  test("exposes every env var read by apps/web/lib/affiliates/**, reservation-url.ts, layout.tsx, trip pages, and conversion webhook", () => {
    const filesToAudit = [
      ...listTsFiles(path.join(REPO_ROOT, "apps/web/lib/affiliates")),
      path.join(REPO_ROOT, "apps/web/lib/search/reservation-url.ts"),
      path.join(REPO_ROOT, "apps/web/app/layout.tsx"),
      path.join(REPO_ROOT, "apps/web/app/(app)/trips/[id]/page.tsx"),
      path.join(REPO_ROOT, "apps/web/app/s/[token]/page.tsx"),
      path.join(REPO_ROOT, "apps/web/app/api/track/conversion/route.ts"),
    ];

    const missing: Array<{ envVar: string; file: string }> = [];

    for (const file of filesToAudit) {
      const source = readFileSync(file, "utf8");
      for (const envVar of extractEnvVarNames(source)) {
        if (IGNORED_RUNTIME_ENV_VARS.has(envVar)) continue;
        if (!buildEnvSet.has(envVar)) {
          missing.push({
            envVar,
            file: path.relative(REPO_ROOT, file),
          });
        }
      }
    }

    expect(missing).toEqual([]);
  });

  test("explicitly includes the production MVP monetization keys and feature gate", () => {
    for (const requiredVar of [
      "STAY22_AID",
      "TRAVELPAYOUTS_MARKER",
      "TRAVELPAYOUTS_TRS",
      "VIATOR_PARTNER_ID",
      "VIATOR_MCID",
      "GETYOURGUIDE_PARTNER_ID",
      "OPENTABLE_AFFILIATE_ID",
      "ESSENTIALS_ESIM_INSURANCE_ENABLED",
      "IMPACT_SITE_VERIFICATION",
    ]) {
      expect(buildEnvSet.has(requiredVar)).toBe(true);
    }
  });
});
