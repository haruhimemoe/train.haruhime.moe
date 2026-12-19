/**
 * @file src/components/training/TrainingResult.tsx
 * @desc A pool against a player's profile: reads the maps' names and demands (loadPoolView, one
 *       getBeatmaps call per 50 maps through the visitor's budget), fits them, and renders
 *       PoolFitView; a plain notice when there is no profile to fit against.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { OsuApiError } from "@haruhimemoe/osu";
import { PoolFitView } from "@/components/training/PoolFitView";
import { ProfileProblem } from "@/components/training/ProfileProblem";
import { requestGate } from "@/lib/training-request";
import type { ProfileWithSamples } from "@/services/profile";
import { loadPoolView } from "@/services/training-view";
import type { PoolMap } from "@/utils/pool-text";
import type { Practice } from "@/utils/practice";
import { fitTrainingPool } from "@/utils/training-fit";

/** The pool, the player's profile, and practice for a saved pool. */
export type TrainingResultProps = {
  maps: readonly PoolMap[];
  result: ProfileWithSamples;
  practice?: ReadonlyMap<number, Practice> | undefined;
};

/**
 * @function TrainingResult
 * @param props {TrainingResultProps} the pool and the player
 * @returns {Promise<JSX.Element>} the fit, or why there isn't one
 */
export const TrainingResult = async ({ maps, result, practice }: TrainingResultProps) => {
  if (result.status !== "ok") return <ProfileProblem status={result.status} />;
  try {
    const view = await loadPoolView(maps, await requestGate());
    const fit = fitTrainingPool(result.profile, maps, view.demandOf, view.shapeOf);
    return <PoolFitView fit={fit} metas={view.metas} pending={view.pending} practice={practice} />;
  } catch (error) {
    if (error instanceof OsuApiError && error.code === "budget") {
      return <ProfileProblem status="busy" />;
    }
    throw error;
  }
};
