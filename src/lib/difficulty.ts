/**
 * @file src/lib/difficulty.ts
 * @desc A map's difficulty after mods, from its .osu bytes with rosu-pp-js (the same version
 *       harumin uses): star rating and its parts, AR, OD and CS at the mods, BPM, the clock rate
 *       and the object count, plus the play length read from the file. Every rosu object is
 *       freed. Server only: rosu-pp-js is WebAssembly.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import type { OsuMod } from "@haruhimemoe/osu/shapes";
import * as rosu from "rosu-pp-js";
import { playSeconds } from "@/utils/osu-file";
import type { RosuNumbers } from "@/utils/samples";

/** A map's numbers and its max combo. */
export type Difficulty = { numbers: RosuNumbers; maxCombo: number };

/**
 * @function computeDifficulty
 * @param bytes {Uint8Array} the .osu file
 * @param mods {readonly OsuMod[]} the score's mods, settings included
 * @returns {Difficulty | null} the numbers, or null when the file isn't an osu! standard map
 */
export const computeDifficulty = (
  bytes: Uint8Array,
  mods: readonly OsuMod[],
): Difficulty | null => {
  const map = new rosu.Beatmap(bytes);
  try {
    if (map.nObjects === 0 || map.mode !== rosu.GameMode.Osu) return null;
    const difficulty = new rosu.Difficulty({ mods: [...mods], lazer: true });
    try {
      const attrs = difficulty.calculate(map);
      const stats = new rosu.BeatmapAttributesBuilder({ map, mods: [...mods] }).build();
      const out: Difficulty = {
        maxCombo: attrs.maxCombo,
        numbers: {
          stars: attrs.stars,
          aim: attrs.aim,
          speed: attrs.speed,
          flashlight: attrs.flashlight,
          sliderFactor: attrs.sliderFactor,
          speedNoteCount: attrs.speedNoteCount,
          ar: stats.ar,
          od: stats.od,
          cs: stats.cs,
          bpm: map.bpm,
          clockRate: stats.clockRate,
          objects: map.nObjects,
          lengthSec: playSeconds(new TextDecoder().decode(bytes), stats.clockRate),
        },
      };
      attrs.free();
      stats.free();
      return out;
    } finally {
      difficulty.free();
    }
  } finally {
    map.free();
  }
};
