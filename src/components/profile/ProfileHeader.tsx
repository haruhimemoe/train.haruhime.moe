/**
 * @file src/components/profile/ProfileHeader.tsx
 * @desc The profile header: player, counts, usual stars and read status (charts slice), with
 *       the index summary slot inside it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { IndexSlot } from "@/components/profile/slots/IndexSlot";
import type { SlotProps } from "@/components/profile/slots/types";

/**
 * @function ProfileHeader
 * @param props {SlotProps} the profile result and whether it is the player's own page
 * @returns {JSX.Element} the header with the index slot
 */
export const ProfileHeader = ({ result, own }: SlotProps) => (
  <IndexSlot result={result} own={own} />
);
