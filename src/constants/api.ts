/**
 * @file src/constants/api.ts
 * @desc Rate limits for train's routes and pages (next-kit's fixed-window counters).
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
 */

/** Every limit train counts. */
export const RATE_LIMITS = {
  /** Profile lookups (each can cost several osu! calls), per IP. */
  profileLookups: { scope: "profile-lookups", limit: 20, windowSeconds: 60 },
  /** Saving notes on your scores, per user. */
  adjustmentWrites: { scope: "adjustment-writes", limit: 20, windowSeconds: 60 },
  /** Deleting your train data, per user. */
  accountDelete: { scope: "account-delete", limit: 3, windowSeconds: 3600 },
  /** Saving and deleting training pools, per user. */
  trainingPoolWrites: { scope: "training-pool-writes", limit: 10, windowSeconds: 60 },
  /** Checking practice on a saved pool (each costs osu! calls), per user. */
  practiceRefresh: { scope: "practice-refresh", limit: 5, windowSeconds: 60 },
  /** Read progress polls (no osu! calls), per IP. */
  readStatus: { scope: "read-status", limit: 60, windowSeconds: 60 },
} as const;
