/**
 * @file tests/unit/utils/scout.test.ts
 * @desc readPlayer refuses empty and overlong names; scoutHref encodes names with spaces and slashes.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import { readPlayer, scoutHref } from "@/utils/scout";

describe("scout urls", () => {
  it("cleans names", () => {
    expect(readPlayer("  Cookiezi ")).toBe("Cookiezi");
    expect(readPlayer("   ")).toBeNull();
    expect(readPlayer(undefined)).toBeNull();
    expect(readPlayer("x".repeat(33))).toBeNull();
  });

  it("encodes both names", () => {
    expect(scoutHref("a b", "c/d")).toBe("/scout/a%20b/vs/c%2Fd");
  });
});
