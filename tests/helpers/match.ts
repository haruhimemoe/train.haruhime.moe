/**
 * @file tests/helpers/match.ts
 * @desc Hand-built osu! matches for the match cost tests: games of fixed scores, team vs or head to head.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { MatchGame, MatchScore, OsuMatch } from "@haruhimemoe/osu/shapes";

/** One score: who, how much, which team. */
export type ScoreSpec = { userId: number; score: number; team?: "red" | "blue" };

const toScore = ({ userId, score, team }: ScoreSpec, slot: number): MatchScore => ({
  userId,
  slot,
  team: team ?? "none",
  score,
  accuracy: 0.95,
  maxCombo: 500,
  misses: 0,
  mods: [],
  passed: true,
});

/**
 * @function makeMatch
 * @param games {ScoreSpec[][]} each finished game's scores
 * @param options {{ id?: number; ended?: boolean; team?: boolean }} id, whether the match is over
 *        (default true) and whether games are team vs (default: when any score has a team)
 * @returns {OsuMatch} a match with one event per game and a user per id
 */
export const makeMatch = (
  games: ScoreSpec[][],
  { id = 111, ended = true, team }: { id?: number; ended?: boolean; team?: boolean } = {},
): OsuMatch => {
  const teamVs = team ?? games.some((g) => g.some((s) => s.team));
  const events = games.map((scores, i) => {
    const game: MatchGame = {
      id: 1000 + i,
      beatmapId: 2000 + i,
      startTime: `2026-12-18T10:${String(i * 5).padStart(2, "0")}:00Z`,
      endTime: `2026-12-18T10:${String(i * 5 + 4).padStart(2, "0")}:00Z`,
      ruleset: "osu",
      scoringType: "scorev2",
      teamType: teamVs ? "team-vs" : "head-to-head",
      mods: [],
      scores: scores.map(toScore),
      beatmap: null,
    };
    return { id: 10 + i, type: "other", text: null, timestamp: game.startTime, userId: null, game };
  });
  const ids = [...new Set(games.flat().map((s) => s.userId))];
  return {
    id,
    name: "OWC: (Red) vs (Blue)",
    startTime: "2026-12-18T10:00:00Z",
    endTime: ended ? "2026-12-18T11:00:00Z" : null,
    events,
    users: ids.map((osuId) => ({ osuId, username: `p${osuId}` }) as OsuMatch["users"][number]),
    firstEventId: 10,
    latestEventId: 10 + games.length - 1,
  };
};
