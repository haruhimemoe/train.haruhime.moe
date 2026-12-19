/**
 * @file tests/integration/app/api/reads.test.ts
 * @desc Read routes. POST /api/internal/reads: 404 while READS_SECRET is unset, 401 without the
 *       bearer secret, 200 with the run. GET /api/read/[osuId]: 400 for a bad id, idle without a
 *       job, the job's progress with a short cache.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/internal/reads/route";
import { GET } from "@/app/api/read/[osuId]/route";
import { noteRead } from "@/services/read-view";
import { setupTestDb } from "../../../helpers/db";
import { params } from "../../../helpers/requests";

setupTestDb();
afterEach(() => {
  vi.stubEnv("READS_SECRET", "");
});

const SECRET = "r".repeat(40);

const run = (secret: string | null = SECRET) =>
  POST(
    new Request("http://localhost/api/internal/reads", {
      method: "POST",
      headers: secret ? { Authorization: `Bearer ${secret}` } : {},
    }),
  );

const poll = (osuId: string) =>
  GET(new Request(`http://localhost/api/read/${osuId}`), params({ osuId }));

describe("/api/internal/reads", () => {
  it("is not there while the secret is unset", async () => {
    expect((await run()).status).toBe(404);
  });

  it("needs the bearer secret, then runs", async () => {
    vi.stubEnv("READS_SECRET", SECRET);
    expect((await run(null)).status).toBe(401);
    expect((await run("x".repeat(40))).status).toBe(401);
    const response = await run();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ jobs: 0, calls: 0, downloads: 0, finished: 0 });
  });
});

describe("/api/read/[osuId]", () => {
  it("refuses a bad id and answers idle without a job", async () => {
    expect((await poll("abc")).status).toBe(400);
    expect((await poll("0")).status).toBe(400);
    expect(await (await poll("55")).json()).toMatchObject({ state: "idle" });
  });

  it("answers the job's progress", async () => {
    await noteRead(
      { osuId: 56, username: "P", avatarUrl: null, countryCode: null },
      { scores: 10, mapsRated: 4, mapsTotal: 10 },
      new Date(),
    );
    const response = await poll("56");
    expect(response.headers.get("Cache-Control")).toBe("private, max-age=5");
    expect(await response.json()).toMatchObject({ state: "running", mapsRated: 4, mapsTotal: 10 });
  });
});
