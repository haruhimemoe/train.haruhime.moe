/**
 * @file src/components/profile/ProfileView.tsx
 * @desc A player's skill and mod tables, or why there are none: a note when some maps are
 *       still waiting to be read, then the two tables side by side on wide screens. The player
 *       and score counts sit in ProfileHeader.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import type { SkillIndex } from "@haruhimemoe/analysis";
import { Card, EmptyState, Notice } from "@haruhimemoe/ui";
import { BucketTable } from "@/components/profile/BucketTable";
import { SkillTable } from "@/components/profile/SkillTable";
import type { PlayerProfile } from "@/services/profile";

/** What getPlayerProfile answered. */
export type ProfileViewProps = { result: PlayerProfile };

/**
 * @function ProfileView
 * @param props {ProfileViewProps} the profile or its status
 * @returns {JSX.Element} the tables, or an empty state that says why
 */
export const ProfileView = ({ result }: ProfileViewProps) => {
  if (result.status === "no-user") {
    return <EmptyState title="No such player">osu! has no player by that name or id.</EmptyState>;
  }
  if (result.status === "busy") {
    return (
      <EmptyState title="Busy">
        train asked osu! for a lot just now. Try again in a minute.
      </EmptyState>
    );
  }
  const pending =
    result.pending > 0 ? (
      <Notice tone="info">
        {`${result.pending} maps are still waiting to be read. Reload in a moment to include them.`}
      </Notice>
    ) : null;
  if (result.status === "no-scores") {
    return (
      <div className="flex flex-col gap-4">
        {pending}
        <EmptyState title="No scores to read">
          This player has no osu! standard scores train can read yet, or notes left none.
        </EmptyState>
      </div>
    );
  }
  const { profile } = result;
  return (
    <div className="flex flex-col gap-6">
      {pending}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card title="Skills">
          <SkillTable
            skills={profile.skills}
            index={"index" in result ? (result.index as SkillIndex | null) : null}
          />
        </Card>
        <Card title="By mod">
          <BucketTable buckets={profile.buckets} />
        </Card>
      </div>
    </div>
  );
};
