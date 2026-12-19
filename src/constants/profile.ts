/**
 * @file src/constants/profile.ts
 * @desc Copy for the profile page: what each skill and mod bucket means, and the self-rating choices.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import type { Bucket, Claim, Skill } from "@haruhimemoe/analysis";

/** Each skill's name and what it's read from. */
export const SKILL_COPY: Readonly<Record<Skill, { name: string; from: string }>> = {
  aim: { name: "Aim", from: "aim difficulty" },
  speed: { name: "Speed", from: "speed difficulty" },
  stamina: { name: "Stamina", from: "speed held over many hard notes" },
  accuracy: { name: "Accuracy", from: "the OD you keep a high accuracy on" },
  reading: { name: "Reading", from: "approach rate, harder with HD" },
  precision: { name: "Precision", from: "aim on small circles" },
};

/** Each mod bucket's name. */
export const BUCKET_COPY: Readonly<Record<Bucket, string>> = {
  NM: "No mod",
  HD: "Hidden",
  HR: "Hard Rock",
  HDHR: "Hidden + Hard Rock",
  DT: "Double Time",
  HT: "Half Time",
  EZ: "Easy",
  FL: "Flashlight",
};

/** The self-rating choices, with "no answer" first. */
export const CLAIM_OPTIONS: readonly { value: Claim | ""; label: string }[] = [
  { value: "", label: "No answer" },
  { value: "weak", label: "Weak" },
  { value: "average", label: "Average" },
  { value: "strong", label: "Strong" },
];

/** What the numbers mean, shown under the skill table. */
export const SKILL_TABLE_NOTE =
  "Index puts every skill on one 0 to 100 scale: 50 is what maps at your usual stars ask for. Rating is your usual level: scores far above or below the rest are left out as pop-offs or bad days. Peak is your single best. Spread is how much your scores vary (lower is steadier). Each rating has its own scale, so compare skills with each other by index.";
