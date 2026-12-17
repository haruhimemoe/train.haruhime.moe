/**
 * @file tests/integration/lib/db-indexes.test.ts
 * @desc Connecting builds train's indexes (the rate-limit TTL) and none in the identity database.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import { RATE_LIMITS_COLLECTION } from "@/constants/db";
import { connectDb, getDb } from "@/lib/db";
import { setupTestDb } from "../../helpers/db";

setupTestDb();

describe("ensureIndexes", () => {
  it("builds the rate-limit TTL", async () => {
    await connectDb();
    const indexes = await getDb().collection(RATE_LIMITS_COLLECTION).indexes();
    expect(indexes.some((i) => i.expireAfterSeconds !== undefined)).toBe(true);
  });
});
