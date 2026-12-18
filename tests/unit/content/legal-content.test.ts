/**
 * @file tests/unit/content/legal-content.test.ts
 * @desc The legal pages keep the clauses the code depends on: images never stored, drafts in the
 *       browser, the per-IP and per-account counters, what reports keep, and account deletion.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Sep 28, 2026
 * @modified Fri Dec 18, 2026
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONTENT } from "@/constants/content";

const privacy = readFileSync("content/legal/privacy.mdx", "utf8");

describe("legal pages", () => {
  it("registers the five-page legal convention", () => {
    expect(CONTENT.entries.legal.map((e) => e.slug)).toEqual([
      "terms",
      "privacy",
      "your-privacy-rights",
      "copyright",
      "disclaimers",
    ]);
  });

  it.each([
    "We don't keep the scores or who asked.",
    "keep only those numbers",
    "lookups count per IP address",
    "until you change or delete them",
    "deletes your notes, saved pools, practice records and teams at once",
    "Pools, practice and teams",
    "`haruhime-signed-in`",
    "writes nothing to it",
  ])("privacy says %s", (clause) => {
    expect(privacy).toContain(clause);
  });
});
