/**
 * @file src/app/me/page.tsx
 * @desc The signed-in player's own profile, then their notes form. Signed out: the hub's sign-in, back here. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { Card, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { AdjustmentsForm } from "@/components/profile/AdjustmentsForm";
import { ProfileView } from "@/components/profile/ProfileView";
import { requireUser } from "@/lib/auth-session";
import { loadProfile } from "@/lib/profile-request";
import { getAdjustments } from "@/services/adjustments";

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "My profile", robots: { index: false } };

/**
 * @function MyProfilePage
 * @returns {Promise<JSX.Element>} the profile and the notes form
 */
export default async function MyProfilePage() {
  const user = await requireUser("/me");
  const [result, adjustments] = await Promise.all([
    loadProfile(user.osuId),
    getAdjustments(user.osuId),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My profile"
        lead="Your skills from your pinned, best and recent scores. Notes below change how it reads."
      />
      <ProfileView result={result} />
      <Card title="Notes on your scores">
        <AdjustmentsForm initial={adjustments} />
      </Card>
    </div>
  );
}
