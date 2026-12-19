/**
 * @file src/services/score-sources/index.ts
 * @desc The score sources a read job runs, in SCORE_SOURCE_IDS order, without the ones not
 *       built yet (enslow is null until its API exists).
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { SCORE_SOURCE_IDS, type ScoreSourceId } from "@/constants/sources";
import { enslowSource } from "@/services/score-sources/enslow";
import { osuSource } from "@/services/score-sources/osu";
import type { ScoreSource } from "@/services/score-sources/types";

const BY_ID: Record<ScoreSourceId, ScoreSource | null> = { osu: osuSource, enslow: enslowSource };

/**
 * @function scoreSources
 * @returns {ScoreSource[]} the built sources, in run order
 */
export const scoreSources = (): ScoreSource[] =>
  SCORE_SOURCE_IDS.flatMap((id) => {
    const source = BY_ID[id];
    return source ? [source] : [];
  });
