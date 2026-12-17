/**
 * @file tests/unit/config/headers.test.ts
 * @desc The security headers on every route, no X-Powered-By, and rosu-pp-js kept out of the bundle.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";

const catchAll = async () => {
  const rules = (await nextConfig.headers?.()) ?? [];
  const rule = rules.find((entry) => entry.source === "/:path*");
  return Object.fromEntries((rule?.headers ?? []).map(({ key, value }) => [key, value]));
};

describe("security headers", () => {
  it("sends the security headers on every route", async () => {
    expect(await catchAll()).toEqual({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy":
        "frame-ancestors 'none'; img-src 'self' data: https:; object-src 'none'; base-uri 'self'; form-action 'self'",
    });
  });

  it("doesn't advertise Next.js and keeps rosu-pp-js external", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    expect(nextConfig.serverExternalPackages).toEqual(["rosu-pp-js"]);
  });
});
