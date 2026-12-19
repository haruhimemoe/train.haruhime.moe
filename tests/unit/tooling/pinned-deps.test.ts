/**
 * @file tests/unit/tooling/pinned-deps.test.ts
 * @desc Every dependency is pinned to an exact version (no ^, ~, ranges or tags), so a new
 *       release (ours on npm included) never lands without a deliberate bump, and the shared
 *       @haruhimemoe packages sit at the versions train is built and tested against.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Sep 28, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import pkg from "../../../package.json";

const EXACT = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

// TEMPORARY: analysis 0.2.0 is linked from ../analysis until it is on npm. Remove this and pin
// "0.2.0" (here and in package.json) once it is published.
const LINKED: Readonly<Record<string, string>> = { "@haruhimemoe/analysis": "file:../analysis" };

/** The shared packages and the versions train uses. */
const SHARED: Readonly<Record<string, string>> = {
  "@haruhimemoe/analysis": "file:../analysis",
  "@haruhimemoe/ui": "0.27.1",
  "@haruhimemoe/osu": "0.11.0",
  "@haruhimemoe/next-kit": "0.20.1",
  "@haruhimemoe/brand": "0.11.0",
  "@haruhimemoe/messages": "0.2.13",
};

describe("package.json", () => {
  it.each([
    ["dependencies", pkg.dependencies],
    ["devDependencies", pkg.devDependencies],
  ])("pins every entry in %s", (_, deps) => {
    const loose = Object.entries(deps).filter(
      ([name, version]) => !EXACT.test(version) && LINKED[name] !== version,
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
