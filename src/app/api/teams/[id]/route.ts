/**
 * @file src/app/api/teams/[id]/route.ts
 * @desc PATCH: change a team's name, kind or members (new usernames looked up on osu!, members
 *       who stay keep their saved profile). DELETE: remove it. Both: 401 signed out; other
 *       sites refused; 10 team writes a minute per user; 404 for a team that isn't the caller's.
 *       Never cached.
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
import { limitUser, noContent, refuseCrossSite } from "@/lib/api";
import { getUserFromHeaders } from "@/lib/auth";
import { teamPatchSchema } from "@/schemas/teams";
import { resolveMembers } from "@/services/team-members";
import { deleteTeam, getTeam, updateTeam } from "@/services/teams";

type Context = { params: Promise<{ id: string }> };

const notFound = () => noStore(jsonError(404, "No such team."));

const guard = async (request: Request) => {
  const user = await getUserFromHeaders(request.headers);
  if (!user) return { response: noStore(jsonError(401, "Sign in first.")) };
  const crossSite = refuseCrossSite(request);
  if (crossSite) return { response: noStore(crossSite) };
  return { user };
};

/**
 * @function PATCH
 * @param request {Request} the change
 * @param context {Context} the team id
 * @returns {Promise<Response>} 204 once changed, or the refusal
 */
export const PATCH = async (request: Request, context: Context): Promise<Response> => {
  const { user, response } = await guard(request);
  if (!user) return response;
  const body = await parseJsonBody(request, teamPatchSchema);
  if (!body.ok) return noStore(body.response);
  const limited = await limitUser(TEAM_WRITES, user);
  if (limited) return limited;
  const { id } = await context.params;
  const team = await getTeam(user.osuId, id);
  if (!team) return notFound();
  const { members: names, ...rest } = body.data;
  if (!names) {
    await updateTeam(user.osuId, id, rest);
    return noContent();
  }
  const subject = `ip:${rateLimitSubject(clientIp(request.headers))}`;
  const resolved = await resolveMembers(names, team.members, subject);
  if (resolved.status === "busy") return noStore(jsonError(503, "osu! is busy. Try in a minute."));
  if (resolved.status === "missing")
    return noStore(jsonError(422, `No osu! player found: ${resolved.names.join(", ")}`));
  await updateTeam(user.osuId, id, { ...rest, members: resolved.members });
  return noContent();
};

/**
 * @function DELETE
 * @param request {Request} the delete
 * @param context {Context} the team id
 * @returns {Promise<Response>} 204 once deleted, or the refusal
 */
export const DELETE = async (request: Request, context: Context): Promise<Response> => {
  const { user, response } = await guard(request);
  if (!user) return response;
  const limited = await limitUser(TEAM_WRITES, user);
  if (limited) return limited;
  const { id } = await context.params;
  return (await deleteTeam(user.osuId, id)) ? noContent() : notFound();
};
