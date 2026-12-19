/**
 * @file src/env.ts
 * @desc train's server environment, wired from @haruhimemoe/next-kit/env: the osu! app's
 *       variables minus BETTER_AUTH_URL (MONGODB_URI, BETTER_AUTH_SECRET shared with the
 *       haruhime.moe hub to verify its session cookie, and OSU_CLIENT_ID/OSU_CLIENT_SECRET for
 *       osu! API client credentials; sign-in itself runs only on the hub), validated with zod on
 *       first use (not at import), so `next build` and the public pages build without them.
 *       SKIP_ENV_VALIDATION=true (CI) swaps missing values for placeholders nothing connects
 *       with, and a production server refuses that when a secret would be one of them.
 *       ADMIN_OSU_IDS, HUB_URL, HUB_COOKIE_DOMAIN, ACCOUNT_FANOUT_SECRET, CATALOG_SECRET, READS_SECRET and ENSLOW_DB_URL are read on every
 *       call by their own getters. Errors name variables and never print values.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import {
  createServerEnv,
  invalidEnv,
  OSU_APP_PLACEHOLDERS,
  OSU_APP_SECRET_KEYS,
  osuAppEnvSchema,
  readIdSet,
  readOptional,
  readOrigin,
} from "@haruhimemoe/next-kit/env";
import type { z } from "zod";

/** next-kit's osu! app schema without BETTER_AUTH_URL: train runs no better-auth of its own. */
const serverEnvSchema = osuAppEnvSchema.omit({ BETTER_AUTH_URL: true });

/** The variables every server request needs. */
export type ServerEnv = z.infer<typeof serverEnvSchema>;

const { BETTER_AUTH_URL: _, ...placeholders } = OSU_APP_PLACEHOLDERS;

const serverEnv = createServerEnv({
  schema: serverEnvSchema,
  placeholders,
  secretKeys: OSU_APP_SECRET_KEYS,
});

/** Every variable in ServerEnv, for .env.example's test. */
export const SERVER_ENV_KEYS = serverEnv.keys;

/** The comma-separated osu! ids with admin rights. */
export const ADMIN_OSU_IDS_KEY = "ADMIN_OSU_IDS";
/** The haruhime.moe hub's origin: sign-in, the account page and session refreshes live there. */
export const HUB_URL_KEY = "HUB_URL";
/** The hub's cookie domain (.haruhime.moe in production), so sign-out can clear its cookies. */
export const HUB_COOKIE_DOMAIN_KEY = "HUB_COOKIE_DOMAIN";
/** The hub's account fan-out secret for this app (its ACCOUNT_SECRET_<APP>). */
export const ACCOUNT_FANOUT_SECRET_KEY = "ACCOUNT_FANOUT_SECRET";
/** The map catalog cron's secret (POST /api/internal/catalog). */
export const CATALOG_SECRET_KEY = "CATALOG_SECRET";
/** The background score read cron's secret (POST /api/internal/reads). */
export const READS_SECRET_KEY = "READS_SECRET";
/** The enslow score DB, a mysql:// URL with read-only credentials. */
export const ENSLOW_DB_URL_KEY = "ENSLOW_DB_URL";
/** The variables read on every call, for .env.example's test. */
export const OPTIONAL_ENV_KEYS = [
  ADMIN_OSU_IDS_KEY,
  HUB_URL_KEY,
  HUB_COOKIE_DOMAIN_KEY,
  ACCOUNT_FANOUT_SECRET_KEY,
  CATALOG_SECRET_KEY,
  READS_SECRET_KEY,
  ENSLOW_DB_URL_KEY,
] as const;

const COOKIE_DOMAIN = /^\.[a-z0-9-]+(?:\.[a-z0-9-]+)*$/;

/** The hub's origin when HUB_URL isn't set. */
export const DEFAULT_HUB_URL = "https://www.haruhime.moe";

/** Validates the server variables, trimmed (tests pass their own source). */
export const parseServerEnv = serverEnv.parse;

/** Throws when SKIP_ENV_VALIDATION would put a placeholder secret on a production server. */
export const assertNoPlaceholderSecrets = serverEnv.assertNoPlaceholderSecrets;

/**
 * @function getServerEnv
 * @returns {ServerEnv} process.env, validated once and memoized
 * @throws {EnvError} naming (never printing) each missing or invalid variable
 */
export const getServerEnv = (): ServerEnv => serverEnv.get();

/**
 * @function getDatabaseUri
 * @returns {string} MONGODB_URI from process.env, validated on its own
 * @throws {EnvError} when it's missing or invalid
 */
export const getDatabaseUri = (): string =>
  serverEnv.pick(process.env, ["MONGODB_URI"]).MONGODB_URI;

/**
 * @function getAdminOsuIds
 * @returns {ReadonlySet<number>} ADMIN_OSU_IDS read now (never memoized); empty when unset
 * @throws {EnvError} naming ADMIN_OSU_IDS when it isn't a comma-separated id list
 */
export const getAdminOsuIds = (): ReadonlySet<number> => readIdSet(ADMIN_OSU_IDS_KEY);

/**
 * @function getHubUrl
 * @returns {string} HUB_URL read now (an origin), or www.haruhime.moe when it's unset
 * @throws {EnvError} naming HUB_URL when it isn't an https origin (http only on localhost)
 */
export const getHubUrl = (): string => readOrigin(HUB_URL_KEY, DEFAULT_HUB_URL);

/**
 * @function getHubCookieDomain
 * @param source {Record<string, string | undefined>} the environment (tests pass their own)
 * @returns {string | undefined} HUB_COOKIE_DOMAIN read now, lowercased, like ".haruhime.moe";
 *          undefined when unset (local dev: host-only cookies)
 * @throws {EnvError} naming HUB_COOKIE_DOMAIN when it isn't a leading-dot domain
 */
export const getHubCookieDomain = (
  source: Record<string, string | undefined> = process.env,
): string | undefined => {
  const raw = readOptional(HUB_COOKIE_DOMAIN_KEY, source)?.toLowerCase();
  if (raw === undefined) return undefined;
  if (!COOKIE_DOMAIN.test(raw)) throw invalidEnv([HUB_COOKIE_DOMAIN_KEY]);
  return raw;
};

/**
 * @function skipsDatabase
 * @returns {boolean} true while SKIP_ENV_VALIDATION is "true" (a CI build): pages that read the
 *          database render empty instead of connecting to a placeholder database
 */
export const skipsDatabase = (): boolean => process.env.SKIP_ENV_VALIDATION?.trim() === "true";

/**
 * @function getAccountFanoutSecret
 * @returns {string | undefined} ACCOUNT_FANOUT_SECRET read now; undefined when unset (the
 *          /api/internal/account routes then answer 503 to every call)
 */
export const getAccountFanoutSecret = (): string | undefined =>
  readOptional(ACCOUNT_FANOUT_SECRET_KEY);

/**
 * @function getCatalogSecret
 * @returns {string | undefined} CATALOG_SECRET read now; undefined when unset (the catalog
 *          route then answers 404)
 */
export const getCatalogSecret = (): string | undefined => readOptional(CATALOG_SECRET_KEY);

/**
 * @function getReadsSecret
 * @returns {string | undefined} READS_SECRET read now; undefined when unset (the reads route
 *          then answers 404)
 */
export const getReadsSecret = (): string | undefined => readOptional(READS_SECRET_KEY);

/**
 * @function getEnslowDbUrl
 * @returns {string | undefined} ENSLOW_DB_URL read now; undefined when unset (reads then skip
 *          the enslow score DB)
 */
export const getEnslowDbUrl = (): string | undefined => readOptional(ENSLOW_DB_URL_KEY);
