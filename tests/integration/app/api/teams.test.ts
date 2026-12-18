/**
 * @file tests/integration/app/api/teams.test.ts
 * @desc POST /api/teams, PATCH and DELETE /api/teams/[id]: owners only, same site, strict
 *       bodies, 10 writes a minute, 20 teams each, unknown names refused, members who stay keep
 *       their snapshot, and account delete removes teams. osu! lookups are stubbed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE, PATCH } from "@/app/api/teams/[id]/route";
import { POST } from "@/app/api/teams/route";
import { TEAM_WRITES } from "@/constants/teams";
import { limiter } from "@/lib/rate-limit";
import { deleteTrainData } from "@/services/account";
import { createTeam, getTeam, listTeams, saveSnapshot } from "@/services/teams";
import { setupTestDb } from "../../../helpers/db";
import { apiRequest, CROSS_SITE, createCast, params } from "../../../helpers/requests";

vi.mock("@/services/team-members", () => ({
  resolveMembers: vi.fn(async (names: string[], known: { osuId: number; username: string }[]) => {
    if (names.includes("nobody")) return { status: "missing", names: ["nobody"] };
    return {
      status: "ok",
      members: names.map(
        (n) =>
          known.find((k) => k.username.toLowerCase() === n.toLowerCase()) ?? {
            osuId: 1000 + n.length * 7 + n.charCodeAt(0),
            username: n,
          },
      ),
    };
  }),
}));

setupTestDb();

const TEAM = { name: "Evergreen", kind: "ours", members: ["alpha", "bravo"] };

const create = (cookie: string | null, body: unknown = TEAM, headers = {}) =>
  POST(apiRequest("POST", "/api/teams", cookie, body, headers));
const patch = (cookie: string | null, id: string, body: unknown, headers = {}) =>
  PATCH(apiRequest("PATCH", `/api/teams/${id}`, cookie, body, headers), params({ id }));
const remove = (cookie: string | null, id: string, headers = {}) =>
  DELETE(apiRequest("DELETE", `/api/teams/${id}`, cookie, undefined, headers), params({ id }));

const idOf = async (response: Response) => ((await response.json()) as { id: string }).id;

beforeEach(() => vi.clearAllMocks());

describe("POST /api/teams", () => {
  it("saves a team for its owner", async () => {
    const { owner } = await createCast();
    const response = await create(owner.cookie);
    expect(response.status).toBe(201);
    const team = await getTeam(owner.osuId, await idOf(response));
    expect(team?.members.map((m) => m.username)).toEqual(["alpha", "bravo"]);
  });

  it("refuses a visitor, another site, a bad body and unknown players", async () => {
    const { owner } = await createCast();
    expect((await create(null)).status).toBe(401);
    expect((await create(owner.cookie, TEAM, CROSS_SITE)).status).toBe(403);
    expect((await create(owner.cookie, { ...TEAM, members: ["solo"] })).status).toBe(400);
    expect((await create(owner.cookie, { ...TEAM, members: ["alpha", "nobody"] })).status).toBe(
      422,
    );
    expect(await listTeams(owner.osuId)).toEqual([]);
  });

  it("keeps at most 20 teams and 10 writes a minute", async () => {
    const { owner, other } = await createCast();
    const member = { osuId: 1, username: "alpha" };
    for (let i = 0; i < 20; i++)
      await createTeam(owner.osuId, { name: `T${i}`, kind: "ours", members: [member, member] });
    expect((await create(owner.cookie)).status).toBe(409);
    for (let i = 0; i < 10; i++) await limiter.hit(TEAM_WRITES, `osu:${other.osuId}`);
    expect((await create(other.cookie)).status).toBe(429);
  });
});

describe("PATCH and DELETE /api/teams/[id]", () => {
  it("lets only the owner change or delete", async () => {
    const { owner, other } = await createCast();
    const id = await idOf(await create(owner.cookie));
    expect((await patch(null, id, { name: "X" })).status).toBe(401);
    expect((await patch(other.cookie, id, { name: "X" })).status).toBe(404);
    expect((await patch(owner.cookie, id, { name: "X" }, CROSS_SITE)).status).toBe(403);
    expect((await patch(owner.cookie, id, {})).status).toBe(400);
    expect((await remove(null, id)).status).toBe(401);
    expect((await remove(other.cookie, id)).status).toBe(404);
    expect((await remove(owner.cookie, "not-an-id")).status).toBe(404);
    expect((await patch(owner.cookie, id, { name: "Renamed" })).status).toBe(204);
    expect((await getTeam(owner.osuId, id))?.name).toBe("Renamed");
    expect((await remove(owner.cookie, id)).status).toBe(204);
    expect(await getTeam(owner.osuId, id)).toBeNull();
  });

  it("keeps the snapshot of members who stay", async () => {
    const { owner } = await createCast();
    const id = await idOf(await create(owner.cookie));
    const alpha = (await getTeam(owner.osuId, id))?.members[0];
    if (!alpha) throw new Error("no member");
    const takenAt = new Date("2026-12-18T00:00:00Z");
    await saveSnapshot(owner.osuId, id, alpha.osuId, { profile: null, takenAt });
    expect((await patch(owner.cookie, id, { members: ["Alpha", "charlie"] })).status).toBe(204);
    const members = (await getTeam(owner.osuId, id))?.members ?? [];
    expect(members.map((m) => m.username)).toEqual(["alpha", "charlie"]);
    expect(members[0]?.snapshot?.takenAt).toEqual(takenAt);
    expect(members[1]?.snapshot).toBeUndefined();
  });
});

describe("account delete", () => {
  it("removes the owner's teams only", async () => {
    const { owner, other } = await createCast();
    await create(owner.cookie);
    await create(other.cookie);
    await deleteTrainData(owner);
    expect(await listTeams(owner.osuId)).toEqual([]);
    expect(await listTeams(other.osuId)).toHaveLength(1);
  });
});
