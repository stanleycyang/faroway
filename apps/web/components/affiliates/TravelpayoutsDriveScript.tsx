import React from "react";
import { getTravelpayoutsDriveScriptUrl } from "@/lib/security/headers";

/**
 * Renders the Travelpayouts Drive verification/monetization script strictly
 * on public marketing & editorial routes—never on auth or authenticated app pages.
 */
export function TravelpayoutsDriveScript() {
  const src = getTravelpayoutsDriveScriptUrl();
  if (!src) return null;
  return (
    <script
      data-noptimize="1"
      data-cfasync="false"
      data-wpfc-render="false"
      src={src}
      async
    />
  );
}
