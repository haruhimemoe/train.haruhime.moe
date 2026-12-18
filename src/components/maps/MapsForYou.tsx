/**
 * @file src/components/maps/MapsForYou.tsx
 * @desc The maps-for-you slot on /me (catalog maps for the weakest skill). Empty until the maps slice fills it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { ProfileWithSamples } from "@/services/profile";

/** The signed-in player's profile (status "ok" only). */
export type MapsForYouProps = { result: Extract<ProfileWithSamples, { status: "ok" }> };

/**
 * @function MapsForYou
 * @param _props {MapsForYouProps} the profile
 * @returns {null} nothing yet
 */
export const MapsForYou = (_props: MapsForYouProps) => null;
