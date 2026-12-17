/**
 * @file src/schemas/account.ts
 * @desc Request bodies for the account routes.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { z } from "zod";

/** DELETE /api/account: the user types their osu! username to confirm. */
export const accountDeleteBodySchema = z.strictObject({
  username: z.string().trim().max(64),
});
