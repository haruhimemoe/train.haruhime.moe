/**
 * @file tests/unit/content/registry.test.ts
 * @desc The content registry, the MDX loaders and the files under content/ name the same pages: train has the legal section only.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { contentFileDrift } from "@haruhimemoe/next-kit/docs/files";
import { expect, it } from "vitest";
import { CONTENT } from "@/constants/content";
import { LOADERS } from "@/content/load";

it("registry, loaders and files agree", () => {
  expect(contentFileDrift(CONTENT)).toEqual({ missingFiles: [], unregistered: [] });
  for (const s of CONTENT.sections)
    expect(Object.keys(LOADERS[s] ?? {}).sort()).toEqual(
      CONTENT.entries[s].map((e) => e.slug).sort(),
    );
});

it("has the legal section only, with nav titles within 32 characters", () => {
  expect(CONTENT.sections).toEqual(["legal"]);
  for (const e of CONTENT.entries.legal)
    expect((e.navTitle ?? e.title).length).toBeLessThanOrEqual(32);
});
