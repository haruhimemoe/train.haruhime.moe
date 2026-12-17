/**
 * @file src/lib/osu-files.ts
 * @desc .osu files from osu! itself (https://osu.ppy.sh/osu/{id}), as harumin fetches them:
 *       size-capped, timed out, and checked against the map's MD5 when the score carries one.
 *       Files aren't kept: only the difficulty worked out from them is (map_demands).
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import { createHash } from "node:crypto";
import { MAX_OSU_FILE_BYTES, OSU_FILE_TIMEOUT_MS, OSU_FILE_URL } from "@/constants/osu";
import { SERVER_USER_AGENT } from "@/constants/site";

/**
 * @function fetchOsuFile
 * @param beatmapId {number} the difficulty
 * @param checksum {string | null} its MD5, when known
 * @returns {Promise<Uint8Array | null>} the file, or null when osu! has none, it's empty, too
 *          big, or doesn't match the checksum
 */
export const fetchOsuFile = async (
  beatmapId: number,
  checksum: string | null,
): Promise<Uint8Array | null> => {
  const response = await fetch(`${OSU_FILE_URL}${beatmapId}`, {
    headers: { "user-agent": SERVER_USER_AGENT },
    signal: AbortSignal.timeout(OSU_FILE_TIMEOUT_MS),
  });
  if (!response.ok) return null;
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_OSU_FILE_BYTES) return null;
  if (checksum && createHash("md5").update(bytes).digest("hex") !== checksum) return null;
  return bytes;
};
