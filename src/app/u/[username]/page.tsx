/**
 * @file src/app/u/[username]/page.tsx
 * @desc Any player's profile by osu! username (or id), read with their own saved notes. Never indexed: it changes with every score.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";
import { loadProfile } from "@/lib/profile-request";

type Params = { params: Promise<{ username: string }> };

/**
 * @function generateMetadata
 * @param props {Params} the route's username
 * @returns {Promise<Metadata>} the title, not indexed
 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  return { title: `${decodeURIComponent(username)}'s profile`, robots: { index: false } };
}

/**
 * @function PlayerPage
 * @param props {Params} the route's username
 * @returns {Promise<JSX.Element>} the player's profile
 */
export default async function PlayerPage({ params }: Params) {
  const username = decodeURIComponent((await params).username)
    .trim()
    .slice(0, 32);
  const result = await loadProfile(username);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`${username}'s profile`} />
      <ProfileView result={result} />
    </div>
  );
}
