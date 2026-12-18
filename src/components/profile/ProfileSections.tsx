/**
 * @file src/components/profile/ProfileSections.tsx
 * @desc A profile page's sections: the skill tables (ProfileView), then one slot per slice (insights; maps for you on the player's own page). Slices fill their slot component, not this file.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { InsightsSection } from "@/components/insights/InsightsSection";
import { MapsForYou } from "@/components/maps/MapsForYou";
import { ProfileView } from "@/components/profile/ProfileView";
import type { ProfileWithSamples } from "@/services/profile";

/** The profile, whether it is the signed-in player's own, and an open skill (?skill=). */
export type ProfileSectionsProps = { result: ProfileWithSamples; own?: boolean; skill?: string };

/**
 * @function ProfileSections
 * @param props {ProfileSectionsProps} the profile and where it is shown
 * @returns {JSX.Element} the skill tables, then the slices' sections when there is a profile
 */
export const ProfileSections = ({ result, own = false, skill }: ProfileSectionsProps) => (
  <div className="flex flex-col gap-6">
    <ProfileView result={result} />
    {result.status === "ok" ? (
      <>
        <InsightsSection result={result} skill={skill} />
        {own ? <MapsForYou result={result} /> : null}
      </>
    ) : null}
  </div>
);
