/**
 * @file tests/unit/tooling/pinned-deps.test.ts
 * @desc Every dependency is pinned to an exact version (no ^, ~, ranges or tags), so a new
 *       release (ours on npm included) never lands without a deliberate bump, and the shared
 *       @haruhimemoe packages sit at the versions train is built and tested against.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Sep 28, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import pkg from "../../../package.json";

const EXACT = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/** The shared packages and the versions train uses. */
const SHARED: Readonly<Record<string, string>> = {
  "@haruhimemoe/analysis": "file:../analysis",
  "@haruhimemoe/ui": "0.27.1",
  "@haruhimemoe/osu": "0.11.0",
  "@haruhimemoe/next-kit": "0.20.1",
  "@haruhimemoe/brand": "0.11.0",
  "@haruhimemoe/messages": "0.2.12",
};

// TEMPORARY: analysis is linked from a sibling checkout until it is on npm.
const LINKED = new Set(["@haruhimemoe/analysis"]);

describe("package.json", () => {
  it.each([
    ["dependencies", pkg.dependencies],
    ["devDependencies", pkg.devDependencies],
  ])("pins every entry in %s", (_, deps) => {
    const loose = Object.entries(deps).filter(
      ([name, version]) => !LINKED.has(name) && !EXACT.test(version),
    );
    expect(loose).toEqual([]);
  });

  it("pins the shared packages at the versions train is built for", () => {
    const all: Record<string, string> = { ...pkg.dependencies, ...pkg.devDependencies };
    const shared = Object.fromEntries(
      Object.entries(all).filter(([name]) => name.startsWith("@haruhimemoe/")),
    );
    expect(shared).toEqual(SHARED);
  });
});
