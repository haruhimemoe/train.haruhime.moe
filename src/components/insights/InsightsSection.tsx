/**
 * @file src/components/insights/InsightsSection.tsx
 * @desc The insights slot on /u and /me (skills in detail, when you play). Empty until the insights slice fills it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { ProfileWithSamples } from "@/services/profile";

/** The profile the section reads (status "ok" only). */
export type InsightsSectionProps = {
  result: Extract<ProfileWithSamples, { status: "ok" }>;
  skill?: string;
};

/**
 * @function InsightsSection
 * @param _props {InsightsSectionProps} the profile with its samples, and an open skill
 * @returns {null} nothing yet
 */
export const InsightsSection = (_props: InsightsSectionProps) => null;
