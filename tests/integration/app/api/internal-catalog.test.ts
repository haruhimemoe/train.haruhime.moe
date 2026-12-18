/**
 * @file tests/integration/app/api/internal-catalog.test.ts
 * @desc POST /api/internal/catalog: 404 while CATALOG_SECRET is unset, 401 without the bearer
 *       secret, 400 for a bad body, 200 with the run (an empty last page here).
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { setupMsw } from "@haruhimemoe/next-kit/testing";
import { HttpResponse, http } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/internal/catalog/route";
import { OSU_SEARCH_URL, OSU_TOKEN_URL } from "@/constants/osu";
import { setupTestDb } from "../../../helpers/db";

setupTestDb();
setupMsw(
  http.post(OSU_TOKEN_URL, () => HttpResponse.json({ access_token: "t", expires_in: 86_400 })),
  http.get(OSU_SEARCH_URL, () => HttpResponse.json({ beatmapsets: [], cursor_string: null })),
);
afterEach(() => {
  vi.stubEnv("CATALOG_SECRET", "");
});

const SECRET = "c".repeat(40);

const call = (body: string, secret: string | null = SECRET) =>
  POST(
    new Request("http://localhost/api/internal/catalog", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
      },
      body,
    }),
  );

describe("/api/internal/catalog", () => {
  it("is not there while the secret is unset", async () => {
    vi.stubEnv("CATALOG_SECRET", "");
    expect((await call("{}")).status).toBe(404);
  });

  it("needs the bearer secret and a readable body", async () => {
    vi.stubEnv("CATALOG_SECRET", SECRET);
    expect((await call("{}", null)).status).toBe(401);
    expect((await call("{}", "x".repeat(40))).status).toBe(401);
    expect((await call('{"maxCalls":99}')).status).toBe(400);
    expect((await call("nope")).status).toBe(400);
  });

  it("runs the walk and answers with what it did", async () => {
    vi.stubEnv("CATALOG_SECRET", SECRET);
    const response = await call('{"status":"loved","maxCalls":2}');
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({
      status: "loved",
      processed: 0,
      rated: 0,
      skipped: 0,
      cursor: null,
      done: true,
    });
    expect((await call("")).status).toBe(200);
  });
});
