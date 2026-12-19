/**
 * @file src/app/me/page.tsx
 * @desc The signed-in player's own profile, then their notes form. Signed out: the hub's sign-in, back here. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import { Card, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { AdjustmentsForm } from "@/components/profile/AdjustmentsForm";
import { ProfileSections } from "@/components/profile/ProfileSections";
import { requireUser } from "@/lib/auth-session";
import { loadProfileWithSamples } from "@/lib/profile-request";
import { getAdjustments } from "@/services/adjustments";

type SearchParams = { searchParams: Promise<{ skill?: string }> };

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "My profile", robots: { index: false } };

/**
 * @function MyProfilePage
 * @param props {SearchParams} ?skill= opens one skill in insights
 * @returns {Promise<JSX.Element>} the profile and the notes form
 */
const MyProfilePage = async ({ searchParams }: SearchParams) => {
  const skill = (await searchParams).skill;
  const user = await requireUser("/me");
  const [result, adjustments] = await Promise.all([
    loadProfileWithSamples(user.osuId),
    getAdjustments(user.osuId),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My profile"
        lead="Your skills from your pinned, best and recent scores. Notes below change how it reads."
      />
      <ProfileSections result={result} own skill={skill} />
      <Card title="Notes on your scores">
        <AdjustmentsForm initial={adjustments} />
      </Card>
    </div>
  );
};

export default MyProfilePage;
