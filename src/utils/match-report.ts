/**
 * @file src/utils/match-report.ts
 * @desc A match's cost table for the /matches page: matchCosts and mapWins from @haruhimemoe/osu/match
 *       turned into rows (name, team, maps played, cost, sorted high first) and red/blue totals, plus
 *       the search params the page reads (formula, warmups). Pure; no math of its own beyond counts and means.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import {
  isTeamGame,
  listGames,
  MATCH_COST_FORMULAS,
  type MatchCostFormula,
  mapWins,
  matchCosts,
} from "@haruhimemoe/osu/match";
import { type OsuMatch, parseMatchId } from "@haruhimemoe/osu/shapes";

/** Most warmups the page accepts. */
export const MAX_WARMUPS = 10;

/** One player's row. */
export type CostRow = {
  userId: number;
  name: string;
  team: "red" | "blue" | null;
  played: number;
  wins: number;
  cost: number;
};

/** One team's totals: players, mean cost, maps won. */
export type TeamTotal = { players: number; meanCost: number; wins: number };

/** What the page shows for a match. */
export type MatchReport = {
  team: boolean;
  games: number;
  rows: CostRow[];
  teams: { red: TeamTotal; blue: TeamTotal } | null;
};

/** The page's options. */
export type ReportOptions = { formula: MatchCostFormula; warmups: number };

/**
 * @function readReportOptions
 * @param params {{ formula?: string; warmups?: string }} the page's search params
 * @returns {ReportOptions} a known formula (default "bathbot") and warmups from 0 to MAX_WARMUPS
 */
export const readReportOptions = (params: {
  formula?: string | undefined;
  warmups?: string | undefined;
}): ReportOptions => {
  const formula = MATCH_COST_FORMULAS.find((f) => f === params.formula) ?? "bathbot";
  const parsed = Number.parseInt(params.warmups ?? "", 10);
  const warmups = Number.isInteger(parsed) ? Math.min(MAX_WARMUPS, Math.max(0, parsed)) : 0;
  return { formula, warmups };
};

/**
 * @function readMatchInput
 * @param input {string | undefined} an mp link or match id from the form
 * @returns {number | null} the match id, or null when it isn't one
 */
export const readMatchInput = (input: string | undefined): number | null => {
  const trimmed = (input ?? "").trim();
  if (!trimmed || trimmed.length > 200) return null;
  try {
    return parseMatchId(trimmed);
  } catch {
    return null;
  }
};

const mean = (values: readonly number[]): number =>
  values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;

/**
 * @function buildMatchReport
 * @param match {OsuMatch} a match from getMatch
 * @param options {ReportOptions} the formula and warmups
 * @returns {MatchReport} each player with a cost, highest first (ties by name); a player's team
 *          is the one they played most games on; red and blue totals when the match is team vs
 */
export const buildMatchReport = (match: OsuMatch, options: ReportOptions): MatchReport => {
  const games = listGames(match, { warmups: options.warmups });
  const team = games.length > 0 && games.every(isTeamGame);
  const costs = matchCosts(match, options);
  const wins = mapWins(match, { warmups: options.warmups });
  const names = new Map(match.users.map((u) => [u.osuId, u.username]));
  const played = new Map<number, number>();
  const sides = new Map<number, { red: number; blue: number }>();
  for (const game of games) {
    for (const score of game.scores) {
      played.set(score.userId, (played.get(score.userId) ?? 0) + 1);
      if (score.team === "none") continue;
      const side = sides.get(score.userId) ?? { red: 0, blue: 0 };
      side[score.team] += 1;
      sides.set(score.userId, side);
    }
  }
  const rows = [...costs].map(([userId, cost]): CostRow => {
    const side = sides.get(userId);
    const teamOf = !team || !side ? null : side.red >= side.blue ? "red" : "blue";
    return {
      userId,
      name: names.get(userId) ?? String(userId),
      team: teamOf,
      played: played.get(userId) ?? 0,
      wins: team ? 0 : (wins.get(userId) ?? 0),
      cost,
    };
  });
  rows.sort((a, b) => b.cost - a.cost || a.name.localeCompare(b.name));
  const total = (side: "red" | "blue"): TeamTotal => {
    const members = rows.filter((r) => r.team === side);
    return {
      players: members.length,
      meanCost: mean(members.map((r) => r.cost)),
      wins: wins.get(side) ?? 0,
    };
  };
  return {
    team,
    games: games.length,
    rows,
    teams: team ? { red: total("red"), blue: total("blue") } : null,
  };
};
