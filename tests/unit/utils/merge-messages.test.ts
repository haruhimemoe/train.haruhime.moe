/**
 * @file tests/unit/utils/merge-messages.test.ts
 * @desc deepMerge: nested keys merge, overlay leaves win, inputs stay untouched.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import { deepMerge } from "@/utils/merge-messages";

describe("deepMerge", () => {
  it("merges nested objects and lets overlay leaves win", () => {
    const base = { train: { nav: { home: "Home", profile: "Me" }, home: { title: "T" } } };
    const overlay = { train: { nav: { profile: "My profile", maps: "Maps" }, maps: {} } };
    expect(deepMerge(base, overlay)).toEqual({
      train: {
        nav: { home: "Home", profile: "My profile", maps: "Maps" },
        home: { title: "T" },
        maps: {},
      },
    });
    expect(base.train.nav.profile).toBe("Me");
  });

  it("replaces a string with an object and an object with a string", () => {
    expect(deepMerge({ a: "x", b: { c: "y" } }, { a: { d: "z" }, b: "w" })).toEqual({
      a: { d: "z" },
      b: "w",
    });
  });
});
