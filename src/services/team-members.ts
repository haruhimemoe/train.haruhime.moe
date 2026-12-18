/**
 * @file src/services/team-members.ts
 * @desc Turns typed osu! usernames into osu! ids (one getUser per name not already known,
 *       inside the osu! budget), and reads a member's profile for their team snapshot.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { OsuApiError } from "@haruhimemoe/osu";
import { getOsuClient, osuBudget } from "@/lib/osu";

/** A team member as stored. */
export type MemberRef = { osuId: number; username: string };

/** The members, or why not. */
export type Resolved =
  | { status: "ok"; members: MemberRef[] }
  | { status: "missing"; names: string[] }
  | { status: "busy" };

/**
 * @function resolveMembers
 * @param names {readonly string[]} usernames, in order
 * @param known {readonly MemberRef[]} members already resolved (matched by name, any case)
 * @param subject {string} the caller's rate-limit subject
 * @returns {Promise<Resolved>} the members in the order given; "missing" lists names osu! has
 *          no player for; "busy" when the osu! budget ran out
 */
export const resolveMembers = async (
  names: readonly string[],
  known: readonly MemberRef[],
  subject: string,
): Promise<Resolved> => {
  const byName = new Map(known.map((m) => [m.username.toLowerCase(), m]));
  const beforeCall = osuBudget.gate(subject);
  const members: MemberRef[] = [];
  const missing: string[] = [];
  try {
    for (const name of names) {
      const hit = byName.get(name.toLowerCase());
      if (hit) {
        members.push(hit);
        continue;
      }
      const user = await getOsuClient().getUser(name, { beforeCall, ruleset: "osu" });
      if (user) members.push({ osuId: user.osuId, username: user.username });
      else missing.push(name);
    }
  } catch (error) {
    if (error instanceof OsuApiError && error.code === "budget") return { status: "busy" };
    throw error;
  }
  if (missing.length > 0) return { status: "missing", names: missing };
  const ids = new Set(members.map((m) => m.osuId));
  if (ids.size !== members.length) return { status: "missing", names: [] };
  return { status: "ok", members };
};
