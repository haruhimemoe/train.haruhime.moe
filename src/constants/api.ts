/**
 * @file src/constants/api.ts
 * @desc Rate limits for train's routes and pages (next-kit's fixed-window counters).
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

/** Every limit train counts. */
export const RATE_LIMITS = {
  /** Profile lookups (each can cost several osu! calls), per IP. */
  profileLookups: { scope: "profile-lookups", limit: 20, windowSeconds: 60 },
  /** Saving notes on your scores, per user. */
  adjustmentWrites: { scope: "adjustment-writes", limit: 20, windowSeconds: 60 },
  /** Deleting your train data, per user. */
  accountDelete: { scope: "account-delete", limit: 3, windowSeconds: 3600 },
} as const;
