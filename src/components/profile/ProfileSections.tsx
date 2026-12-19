/**
 * @file src/components/profile/ProfileSections.tsx
 * @desc A profile page's sections in their fixed order: header (with the index slot), read
 *       progress, the skill tables, sub-skills, insights, maps for you and the active training
 *       period. Each slot is a file owned by one slice; slices fill their slot, not this file.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { InsightsSection } from "@/components/insights/InsightsSection";
import { MapsForYou } from "@/components/maps/MapsForYou";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileView } from "@/components/profile/ProfileView";
import { PeriodsSlot } from "@/components/profile/slots/PeriodsSlot";
import { ReadProgressSlot } from "@/components/profile/slots/ReadProgressSlot";
import { SubSkillsSlot } from "@/components/profile/slots/SubSkillsSlot";
import type { ProfileWithSamples } from "@/services/profile";

/** The profile, whether it is the signed-in player's own, and an open skill (?skill=). */
export type ProfileSectionsProps = { result: ProfileWithSamples; own?: boolean; skill?: string };

/**
 * @function ProfileSections
 * @param props {ProfileSectionsProps} the profile and where it is shown
 * @returns {JSX.Element} the slots and tables, with the profile-only sections when there is one
 */
export const ProfileSections = ({ result, own = false, skill }: ProfileSectionsProps) => (
  <div className="flex flex-col gap-6">
    <ProfileHeader result={result} own={own} />
    <ReadProgressSlot result={result} own={own} />
    <ProfileView result={result} />
    <SubSkillsSlot result={result} own={own} />
    {result.status === "ok" ? (
      <>
        <InsightsSection result={result} skill={skill} />
        {own ? <MapsForYou result={result} /> : null}
      </>
    ) : null}
    <PeriodsSlot result={result} own={own} />
  </div>
);
