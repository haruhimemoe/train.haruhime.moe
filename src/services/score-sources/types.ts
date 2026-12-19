/**
 * @file src/services/score-sources/types.ts
 * @desc The ScoreSource contract every score source meets (osu! first, the enslow score DB
 *       later): one resumable step of work at a time, each network call behind beforeCall.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { Source } from "@haruhimemoe/analysis";
import type { OsuScore } from "@haruhimemoe/osu/shapes";
import type { ScoreSourceId } from "@/constants/sources";

/** A score and the list it came from. */
export type SourcedScore = { score: OsuScore; source: Source };

/** Where a source stopped: plain JSON, stored on the read job as is. */
export type SourceCursor = { [key: string]: unknown };

/** What a step may know: the budget gate, and maps not worth asking about again. */
export type SourceContext = {
  beforeCall: () => Promise<boolean>;
  /** Beatmap ids already covered (a pinned or best score, or asked within a day). */
  covered: ReadonlySet<number>;
};

/** One step's result. `checked` lists beatmaps asked about; `left` estimates calls to go. */
export type SourceStep = {
  scores: SourcedScore[];
  cursor: SourceCursor | null;
  done: boolean;
  checked?: number[];
  left?: number;
};

/** A score source. */
export type ScoreSource = {
  id: ScoreSourceId;
  /** One step of work; returns scores found and the cursor to resume from. Must call
   * beforeCall before every network call (a no throws OsuApiError "budget"). */
  step: (osuId: number, cursor: SourceCursor | null, ctx: SourceContext) => Promise<SourceStep>;
};
