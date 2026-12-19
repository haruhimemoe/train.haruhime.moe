/**
 * @file src/components/insights/InsightsSection.tsx
 * @desc The insights slot on /u and /me: skills in detail (?skill=) and when the player plays, from the samples the profile already fetched (no extra osu! calls).
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { playFrequency, skillDrivers, skillTrend } from "@haruhimemoe/analysis";
import { cookies } from "next/headers";
import { SkillDetail } from "@/components/insights/SkillDetail";
import { TimeZoneCookie } from "@/components/insights/TimeZoneCookie";
import { WhenYouPlay } from "@/components/insights/WhenYouPlay";
import type { ProfileWithSamples } from "@/services/profile";
import { playBars } from "@/utils/chart-bins";
import { resolveTimeZone, skillParam, toPlayTimes } from "@/utils/play-times";

/** The profile the section reads (status "ok" only). */
export type InsightsSectionProps = {
  result: Extract<ProfileWithSamples, { status: "ok" }>;
  skill?: string;
};

/**
 * @function InsightsSection
 * @param props {InsightsSectionProps} the profile with its samples, and an open skill
 * @returns {Promise<JSX.Element>} the two insights cards
 */
export const InsightsSection = async ({ result, skill }: InsightsSectionProps) => {
  const now = new Date();
  const timeZone = resolveTimeZone((await cookies()).get("tz")?.value);
  const open = skillParam(skill);
  const rows = new Map(result.scores.map((s) => [s.scoreId, s]));
  const playedAt = new Map(result.samples.map((s) => [s.scoreId, s.playedAt]));
  const drivers = skillDrivers(result.samples, open, { now }).map((d) => {
    const row = rows.get(d.scoreId);
    return {
      ...d,
      name: row ? `${row.artist} - ${row.title} [${row.version}]` : `#${d.beatmapId}`,
      playedAt: playedAt.get(d.scoreId) ?? "",
    };
  });
  const plays = toPlayTimes(result.samples, result.scores);
  const frequency = playFrequency(plays, { timeZone, now });
  return (
    <>
      <TimeZoneCookie current={timeZone} />
      <SkillDetail skill={open} drivers={drivers} trend={skillTrend(result.samples, open)} />
      <WhenYouPlay
        frequency={frequency}
        activity={playBars(frequency.perWeek, plays, { timeZone, now })}
        timeZone={timeZone}
        plays={plays.length}
      />
    </>
  );
};
