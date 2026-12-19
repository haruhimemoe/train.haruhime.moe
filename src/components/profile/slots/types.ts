/**
 * @file src/components/profile/slots/types.ts
 * @desc The props every profile slot takes: the whole profile result (any status) and whether
 *       it is the signed-in player's own page.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { ProfileWithSamples } from "@/services/profile";

/** A profile slot's props. */
export type SlotProps = { result: ProfileWithSamples; own: boolean };
