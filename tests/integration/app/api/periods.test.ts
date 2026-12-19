/**
 * @file tests/integration/app/api/periods.test.ts
 * @desc The period routes end to end: create, change and delete periods; log, change and
 *       delete sessions; owners only (404 for others), same site, strict bodies, days inside the
 *       period, own pools only, 30 writes a minute, 20 periods each; the start index snapshot;
 *       account export and delete cover periods, sessions and snapshots.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import {
  DELETE as deletePeriodRoute,
  PATCH as patchPeriodRoute,
} from "@/app/api/periods/[id]/route";
import {
  DELETE as deleteSessionRoute,
  PATCH as patchSessionRoute,
} from "@/app/api/periods/[id]/sessions/[sessionId]/route";
import { POST as postSession } from "@/app/api/periods/[id]/sessions/route";
import { POST as postPeriod } from "@/app/api/periods/route";
import { SAVED_POOLS_COLLECTION } from "@/constants/db";
import { PERIOD_WRITES } from "@/constants/periods";
import { connectedDb } from "@/lib/db";
import { limiter } from "@/lib/rate-limit";
import { saveSnapshot } from "@/services/index-snapshots";
import { deleteOwned, exportOwned } from "@/services/owned";
import { getSession, listSessions } from "@/services/period-sessions";
import { createPeriod, getPeriod } from "@/services/periods";
import type { IndexValues } from "@/utils/period-goals";
import { setupTestDb } from "../../../helpers/db";
import { apiRequest, CROSS_SITE, createCast, params } from "../../../helpers/requests";

setupTestDb();

const PERIOD = { name: "EGC", start: "2026-12-01", end: "2026-12-31", goals: ["aim", "aim.jumps"] };
const SESSION = { date: "2026-12-19", minutes: 45, focus: "aim", maps: [1, 2], notes: "jumps" };

const create = (cookie: string | null, body: unknown = PERIOD, headers = {}) =>
  postPeriod(apiRequest("POST", "/api/periods", cookie, body, headers));
const patch = (cookie: string | null, id: string, body: unknown, headers = {}) =>
  patchPeriodRoute(
    apiRequest("PATCH", `/api/periods/${id}`, cookie, body, headers),
    params({ id }),
  );
const remove = (cookie: string | null, id: string) =>
  deletePeriodRoute(apiRequest("DELETE", `/api/periods/${id}`, cookie), params({ id }));
const log = (cookie: string | null, id: string, body: unknown = SESSION, headers = {}) =>
  postSession(
    apiRequest("POST", `/api/periods/${id}/sessions`, cookie, body, headers),
    params({ id }),
  );
const patchSession = (cookie: string | null, id: string, sessionId: string, body: unknown) =>
  patchSessionRoute(
    apiRequest("PATCH", `/api/periods/${id}/sessions/${sessionId}`, cookie, body),
    params({ id, sessionId }),
  );
const removeSession = (cookie: string | null, id: string, sessionId: string) =>
  deleteSessionRoute(
    apiRequest("DELETE", `/api/periods/${id}/sessions/${sessionId}`, cookie),
    params({ id, sessionId }),
  );

const idOf = async (response: Response) => ((await response.json()) as { id: string }).id;

const VALUES: IndexValues = {
  index: {
    stars: 5,
    skills: {
      aim: { index: 42, confidence: 1 },
      speed: null,
      stamina: null,
      accuracy: null,
      reading: null,
      precision: null,
    },
  },
  subIndex: { "aim.jumps": 30 },
};

describe("periods", () => {
  it("creates a period with the latest index as its start, and lets the owner change it", async () => {
    const { owner } = await createCast();
    await saveSnapshot(owner.osuId, VALUES, new Date());
    const response = await create(owner.cookie);
    expect(response.status).toBe(201);
    const id = await idOf(response);
    expect((await getPeriod(owner.osuId, id))?.startIndex).toEqual(VALUES);
    expect((await patch(owner.cookie, id, { name: "EGC 2027" })).status).toBe(204);
    expect((await getPeriod(owner.osuId, id))?.name).toBe("EGC 2027");
    expect((await patch(owner.cookie, id, { end: "2026-11-01" })).status).toBe(422);
  });

  it("refuses visitors, other sites, bad bodies and someone else's pool", async () => {
    const { owner, other } = await createCast();
    expect((await create(null)).status).toBe(401);
    expect((await create(owner.cookie, PERIOD, CROSS_SITE)).status).toBe(403);
    expect((await create(owner.cookie, { ...PERIOD, extra: 1 })).status).toBe(400);
    const db = await connectedDb();
    await db
      .collection(SAVED_POOLS_COLLECTION)
      .insertOne({ _id: "pool1", ownerId: other.osuId } as never);
    expect((await create(owner.cookie, { ...PERIOD, poolId: "pool1" })).status).toBe(422);
    expect((await create(other.cookie, { ...PERIOD, poolId: "pool1" })).status).toBe(201);
  });

  it("is 404 to anyone but its owner", async () => {
    const { owner, other } = await createCast();
    const id = await idOf(await create(owner.cookie));
    expect((await patch(other.cookie, id, { name: "X" })).status).toBe(404);
    expect((await remove(other.cookie, id)).status).toBe(404);
    expect((await log(other.cookie, id)).status).toBe(404);
    expect((await remove(owner.cookie, "nope")).status).toBe(404);
    expect(await getPeriod(owner.osuId, id)).not.toBeNull();
  });

  it("keeps 20 periods each and 30 writes a minute", async () => {
    const { owner, other } = await createCast();
    for (let i = 0; i < 20; i++) await createPeriod(owner.osuId, { ...PERIOD, name: `P${i}` });
    expect((await create(owner.cookie)).status).toBe(409);
    for (let i = 0; i < 30; i++) await limiter.hit(PERIOD_WRITES, `osu:${other.osuId}`);
    expect((await create(other.cookie)).status).toBe(429);
  });
});

describe("sessions", () => {
  it("logs, changes and deletes a session inside the period", async () => {
    const { owner, other } = await createCast();
    const id = await idOf(await create(owner.cookie));
    const response = await log(owner.cookie, id);
    expect(response.status).toBe(201);
    const sessionId = await idOf(response);
    expect((await log(owner.cookie, id, { ...SESSION, date: "2027-01-01" })).status).toBe(422);
    expect((await log(owner.cookie, id, { ...SESSION, minutes: 0 })).status).toBe(400);
    expect((await patchSession(other.cookie, id, sessionId, { minutes: 5 })).status).toBe(404);
    expect((await patchSession(owner.cookie, id, sessionId, { date: "2026-11-30" })).status).toBe(
      422,
    );
    expect((await patchSession(owner.cookie, id, sessionId, { minutes: 60, feel: 4 })).status).toBe(
      204,
    );
    expect(await getSession(owner.osuId, id, sessionId)).toMatchObject({ minutes: 60, feel: 4 });
    expect((await removeSession(other.cookie, id, sessionId)).status).toBe(404);
    expect((await removeSession(owner.cookie, id, sessionId)).status).toBe(204);
    expect(await listSessions(owner.osuId, id)).toEqual([]);
  });

  it("goes with its period", async () => {
    const { owner } = await createCast();
    const id = await idOf(await create(owner.cookie));
    await log(owner.cookie, id);
    expect((await remove(owner.cookie, id)).status).toBe(204);
    expect(await listSessions(owner.osuId, id)).toEqual([]);
  });
});

describe("account export and delete", () => {
  it("exports and deletes periods, sessions and snapshots", async () => {
    const { owner, other } = await createCast();
    await saveSnapshot(owner.osuId, VALUES, new Date());
    const id = await idOf(await create(owner.cookie));
    await log(owner.cookie, id);
    const otherId = await idOf(await create(other.cookie));
    const data = await exportOwned(owner.osuId);
    expect(data.training_periods).toHaveLength(1);
    expect(data.training_sessions).toHaveLength(1);
    expect(data.index_snapshots).toHaveLength(1);
    await deleteOwned(owner.osuId);
    const after = await exportOwned(owner.osuId);
    expect(after.training_periods).toEqual([]);
    expect(after.training_sessions).toEqual([]);
    expect(after.index_snapshots).toEqual([]);
    expect(await getPeriod(other.osuId, otherId)).not.toBeNull();
  });
});
