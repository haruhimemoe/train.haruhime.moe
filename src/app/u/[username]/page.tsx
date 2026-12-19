/**
 * @file src/app/u/[username]/page.tsx
 * @desc Any player's profile by osu! username (or id), read with their own saved notes. Never indexed: it changes with every score.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import { PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { ProfileSections } from "@/components/profile/ProfileSections";
import { loadProfileWithSamples } from "@/lib/profile-request";

type Params = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ skill?: string }>;
};

/**
 * @function generateMetadata
 * @param props {Params} the route's username
 * @returns {Promise<Metadata>} the title, not indexed
 */
export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const { username } = await params;
  return { title: `${decodeURIComponent(username)}'s profile`, robots: { index: false } };
};

/**
 * @function PlayerPage
 * @param props {Params} the route's username
 * @returns {Promise<JSX.Element>} the player's profile
 */
const PlayerPage = async ({ params, searchParams }: Params) => {
  const skill = (await searchParams).skill;
  const username = decodeURIComponent((await params).username)
    .trim()
    .slice(0, 32);
  const result = await loadProfileWithSamples(username);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`${username}'s profile`} />
      <ProfileSections result={result} skill={skill} />
    </div>
  );
};

export default PlayerPage;
