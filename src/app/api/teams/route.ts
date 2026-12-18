/**
 * @file src/app/api/teams/route.ts
 * @desc POST: the signed-in user saves a team (ours or an opponent) of 2 to 8 osu! usernames,
 *       each looked up on osu! inside its budget. 401 signed out; other sites refused; a strict
 *       body; 10 team writes a minute per user; 409 past 20 teams; 422 for a name osu! doesn't
 *       know; 503 when osu! is busy. 201 with the team's id. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import {
  clientIp,
  jsonError,
  noStore,
  parseJsonBody,
  rateLimitSubject,
} from "@haruhimemoe/next-kit/server";
import { TEAM_WRITES } from "@/constants/teams";
import { limitUser, refuseCrossSite } from "@/lib/api";
import { getUserFromHeaders } from "@/lib/auth";
import { teamBodySchema } from "@/schemas/teams";
import { resolveMembers } from "@/services/team-members";
import { createTeam } from "@/services/teams";

/**
 * @function POST
 * @param request {Request} the new team
 * @returns {Promise<Response>} 201 with { id }, or the refusal
 */
export const POST = async (request: Request): Promise<Response> => {
  const user = await getUserFromHeaders(request.headers);
  if (!user) return noStore(jsonError(401, "Sign in first."));
  const crossSite = refuseCrossSite(request);
  if (crossSite) return noStore(crossSite);
  const body = await parseJsonBody(request, teamBodySchema);
  if (!body.ok) return noStore(body.response);
  const limited = await limitUser(TEAM_WRITES, user);
  if (limited) return limited;
  const subject = `ip:${rateLimitSubject(clientIp(request.headers))}`;
  const resolved = await resolveMembers(body.data.members, [], subject);
  if (resolved.status === "busy") return noStore(jsonError(503, "osu! is busy. Try in a minute."));
  if (resolved.status === "missing")
    return noStore(jsonError(422, `No osu! player found: ${resolved.names.join(", ")}`));
  const team = await createTeam(user.osuId, { ...body.data, members: resolved.members });
  if (!team) return noStore(jsonError(409, "You can keep 20 teams. Delete one first."));
  return noStore(Response.json({ id: team.id }, { status: 201 }));
};
