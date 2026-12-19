# AGENTS.md

Rules for any agent (or human) working in this repo. Authoritative; `CLAUDE.md` only layers on top.

## 1. What this is

train.haruhime.moe is an osu! skill profile. `/u/<username>` (anyone) and `/me` (signed in) read the player's pinned (100), best (100) and recent (50, fails included) osu! standard scores, rate each unique (beatmap, mods) after mods with rosu-pp-js, turn each score into an `@haruhimemoe/analysis` sample and render `buildProfile`: per skill rating, peak, spread, outliers and confidence; per mod bucket count, stars, accuracy and last played. Signed-in players keep notes that feed `buildProfile`'s adjustments. No public API and no API keys.

The training platform (`docs/specs/2026-12-18-training-platform.md`) adds, by route:
- `/maps`: the map catalog by skill, status (ranked, loved, graveyard, pending), stars and length; `/me` suggests maps for the weakest skill.
- `/u` and `/me` insights: skills in detail (`?skill=`) and when you play (weekday by hour, plays per week, mods, stars, length, mappers).
- `/scout/<a>/vs/<b>`: two players compared by skill and mod bucket. `/matches/<id>`: match costs, warmups, team totals.
- `/training`: import a pool (text or a pools.haruhime.moe id), preview it for anyone (`/training/preview`), save it (signed in) and track practice per map (`/training/<id>`).
- `/teams`: saved teams, skill coverage, slot assignment, and a pick and ban advisor at `/teams/<id>/draft`.

Arrow functions only in new code (`export const X = () => ...`); `function` stays only in older files and default-export pages that already use it.

**Temporary, review before launch:**
- `src/lib/osu-search.ts` calls osu!'s beatmapset search itself (client-credentials token, `beforeCall` first) because `@haruhimemoe/osu` 0.11.0 has none. Move it into `@haruhimemoe/osu` as `searchBeatmapsets` at its next release.
- `@haruhimemoe/analysis` is linked as `file:../analysis` (0.2.0, allowed in `tests/unit/tooling/pinned-deps.test.ts`) until 0.2.0 is on npm; then pin `"0.2.0"` and drop the allowance. Turbopack can't follow the symlink, so after every `bun install` run: `rm -rf node_modules/@haruhimemoe/analysis && mkdir node_modules/@haruhimemoe/analysis && cp -R ../analysis/package.json ../analysis/dist node_modules/@haruhimemoe/analysis/` (build analysis first).
- `src/messages/overlay.json` holds train strings not yet in `@haruhimemoe/messages`, deep-merged over the `train` catalog by `src/i18n/request.ts` and `tests/setup/components.ts` (`src/utils/merge-messages.ts`, overlay wins). Each dial-in slice adds strings only under its own key (`index`, `sources`, `subskills`, `charts`, `periods`). Empty it when the next messages release absorbs them.
- The hub lists `train.haruhime.moe` in `HUB_HOSTS` and fans account export/delete out here (`ACCOUNT_SECRET_TRAIN` on the hub = this app's `ACCOUNT_FANOUT_SECRET`). It joins the hub's tool list and `/account`'s connected apps at launch.

## 2. Layout

```
src/app/            routes only (thin; compose components)
src/components/     feature folders (account/, home/, insights/, layout/, maps/, matches/, profile/, scout/, teams/, training/); primitives from @haruhimemoe/ui
src/constants/      static data (site, content registry, db names, api limits, osu limits, profile copy)
src/content/        load.ts: one MDX loader per legal page
src/utils/          pure helpers (score to sample, rosu numbers to MapDemand, .osu play length, formatting, notes form)
src/lib/            plumbing from @haruhimemoe/next-kit (db, auth, rate limits, route guards), rosu-pp (difficulty.ts),
                    .osu downloads (osu-files.ts), the profile request guard
src/services/       database and osu! work: scores, demands (the map cache), profile, adjustments, account
src/schemas/        zod schemas (notes body, account delete, session user)
content/legal/      MDX legal pages, registered in src/constants/content.ts
tests/              unit/ (node), components/ (jsdom), integration/ (node + in-memory Mongo), helpers/, setup/
```

## 3. Code style

- TypeScript 7, `strict`, `noUncheckedIndexedAccess`. No `any`; validate external data with zod.
- Biome is the only linter and formatter (`bun run check`, `bun run check:fix`).
- No barrel files in `src/`. One component per file, PascalCase, Tailwind only. Copy goes in `src/constants/` or the `train` catalog of `@haruhimemoe/messages`, helpers in `src/utils/`.
- Take what the shared packages have: server plumbing from `@haruhimemoe/next-kit` (wired once in `src/lib/` and `src/env.ts`), UI from `@haruhimemoe/ui`, osu! calls through `@haruhimemoe/osu`'s client (`getOsuClient`), analysis from `@haruhimemoe/analysis` (never re-implement its stats here).
- Files under about 250 lines, components under about 200 (`tests/unit/tooling/file-size.test.ts`).
- `utils/` is pure. Server-only modules `import "server-only"`. Client code never imports the `@haruhimemoe/osu` root (it holds the osu! secret; `tests/unit/tooling/client-imports.test.ts`). rosu-pp-js is server-only and listed in `serverExternalPackages`; free every rosu object.

## 4. File headers

Every `.ts`, `.tsx`, `.mjs` and `.css` file starts with the `@file / @desc / @author / @created / @modified` block (dates like `Wed Dec 16, 2026`). Update `@modified` on edits. Every export gets a doc comment; exported functions, components and route handlers get `@function`, `@param`, `@returns`. `tests/unit/tooling/jsdoc.test.ts` checks them.

## 5. Tests

- Everything under `tests/`, mirroring `src/`. Write the failing test first. `bun run test` runs all three projects; unit runs with `TZ=America/Los_Angeles`.
- Tests never reach the network (msw through next-kit's `setupMsw`). Integration tests use `setupTestDb()` and `createCast()`. Every API route has a test for its permissions.
- Coverage floor: 90% on `src/utils/**` and `src/schemas/**`.

## 6. Visual system

osu!-web look from `@haruhimemoe/ui`; `src/app/globals.css` pins `--hue: 235` and `--h2-l: 40%` (placeholder, see section 1). Dark only. Page titles go through `PageHeader`; tables are ui's `Table` with `numeric` cells.

## 7. Legal copy and docs

- Legal pages are next-kit's five-page convention, registered in `src/constants/content.ts`, loaded in `src/content/load.ts`, mirrored at `<path>.md`. `bun run standards` (`next-kit check`) must pass. Bump `lastUpdated` with any wording change.
- Anything new we store, or a new counter, goes in `privacy.mdx` and `src/constants/legal-site.ts`.
- A change people see updates the README's Features. No em dashes in copy (`tests/unit/content/copy-rules.test.ts`).

## 8. Profiles

- `getPlayerProfile` (`src/services/profile.ts`): `osuBudget.gate` (50 a minute across instances, 20 per IP) wraps every osu! call; a spent budget is `{ status: "busy" }`. Profile lookups also count 20 a minute per IP (`profileLookups`).
- Scores: `fetchScores` (`src/services/scores.ts`) gets pinned, best and recent at once and keeps each score once, pinned first. Only `ruleset: "osu"` scores become samples.
- Difficulty: `demandKey(beatmapId, mods)` sorts acronyms and drops mods that don't change difficulty (CL, NF, SD, PF, SO, TD, MR, AC, BG, MU); settings stay in the key. `getDemands` reads `map_demands` (`{ _id: key, map, maxCombo, computedAt }`), computes at most `MAX_NEW_MAPS_PER_PROFILE` (120) missing ones per request, 6 at a time, and reports the rest as `pending`. A map is downloaded from `https://osu.ppy.sh/osu/<id>` (5 MB cap, 15 s timeout), checked against the score's beatmap checksum, rated with `lazer: true`, and its length read from `[HitObjects]` (`playSeconds`), divided by the clock rate. Non-standard maps and maps with no objects are skipped.
- `getProfileWithSamples` returns the profile plus its `samples` and `scores` (`ScoreMeta`: map names, mapper, stars per score), so pages that need more than the tables share one score fetch; `getPlayerProfile` is it without them. Pages load it through `loadProfileWithSamples` (`src/lib/profile-request.ts`, one profile lookup per call). `/u` and `/me` render `ProfileSections`: the tables, then slot components `src/components/insights/InsightsSection.tsx` and (own page only) `src/components/maps/MapsForYou.tsx`, filled by their slices.
- Dial-in (`docs/specs/2026-12-19-dial-in.md`): `ProfileSections` renders, in order, `ProfileHeader` (with `slots/IndexSlot`), `slots/ReadProgressSlot`, `ProfileView`, `slots/SubSkillsSlot`, `InsightsSection`, `MapsForYou` (own page) and `slots/PeriodsSlot`. Every slot takes `SlotProps` (`{ result: ProfileWithSamples; own: boolean }`, `slots/types.ts`) and never refetches: the `ok` result carries `index` (`profileIndex`, null without usual stars), `subSkills` (`buildSubSkills`, null until samples have a map shape) and `read` (`ReadStatus`, `src/services/read-status.ts`); `no-scores` carries `read` too. `weakSkill` is `weakestSkill(profileIndex(profile), WEAK_SKILL_MIN_CONFIDENCE)`, so skills compare on the 0 to 100 index, not raw ratings. Maps under 60 seconds give no stamina.
- Index slice: `slots/IndexSlot` and `/scout`'s `ScoutRadar` render `src/components/index/RadarPanel` (client; skills or sub-skills, chart or table) from `src/utils/radar-views.ts`; geometry in `src/utils/radar.ts`, axes and the stamina short-map note in `src/utils/skill-index.ts`. Scout indexes both players at the first player's `usualStars`. `profileIndexAt` measures stamina at the lower of those stars and `SkillRead.stars` for stamina (its long maps' stars), so short DT farming does not drag stamina down. The radar SVG is `role="img"` with non-focusable points; the table toggle is the keyboard and screen reader view.
- Insights (`src/components/insights/`, `src/utils/play-times.ts`) read only `samples` and `scores`, never osu!. Play times count in the `tz` cookie's zone (set client-side by `TimeZoneCookie`, default UTC).
- Sub-skills: `mapShape` (`src/utils/map-shape.ts`, pure) reads jumps, flow, sharp angles, sliders, runs (bursts 3-8, streams 9-32, deathstreams 33+) and rhythm changes from the `.osu` already downloaded; `getDemands` saves it as `shape` on new `map_demands` rows (old rows get one only when re-downloaded) and the profile passes it on each sample. The catalog writes `subShares` nested by skill (`{ aim: { jumps } }`, no dots in field names) and re-rates stored maps without it inside the same 100-download cap; `/maps?sub=aim.jumps` keeps rows with share >= 0.3 and the filter shows once any row has shares. `slots/SubSkillsSlot` + `src/components/subskills/` render one `<details>` per skill.
- Charts are plain SVG: y ticks from `src/utils/chart-axes.ts` (`niceAxis`, `place`), re-binning in `src/utils/chart-bins.ts` (lengths capped at a 10m+ bin, weeks from the first play or months when fewer than 8 weeks have plays, busiest heatmap cell); each chart is a named image plus its `ChartTable`. `ProfileHeader` holds avatar, scores read, usual stars and last played above the index slot.
- `toMapDemand` clamps AR and OD to [-10, 13], CS to [0, 10] and slider factor to [0, 1], and scales BPM by the clock rate.

## 9. Notes, accounts and data

- The database is always `train` (`DB_NAME` in `src/lib/db.ts`); collections `map_demands`, `adjustments` (`{ _id: osuId, adjustments, updatedAt }`), `rate_limits`, and for the training platform `map_catalog`, `catalog_cursor`, `match_cache`, `saved_pools`, `pool_practice`, `teams`, and for dial-in `read_jobs` (`_id`: osu! id), `player_scores` (`osuId`), `training_periods`, `training_sessions`, `index_snapshots` (names in `src/constants/db.ts`, indexes in `src/lib/db-indexes.ts`; map shapes are the `shape` field on `map_demands`). `saved_pools`, `pool_practice`, `teams`, `training_periods`, `training_sessions` and `index_snapshots` are `OWNED_COLLECTIONS` keyed by `ownerId` (osu! id); `src/services/owned.ts` exports and deletes them, plus `read_jobs` and `player_scores` by the player's osu! id, with the account. Server env comes from `src/env.ts` only. Never print a secret; never read `.env.local` in a tool call.
- `PUT /api/adjustments`: session, `refuseCrossSite`, strict body (`src/schemas/adjustments.ts`: at most 50 ranges, from before to), 20 a minute per user keyed `osu:<osuId>`, replaces the notes, 204.
- Teams: `POST /api/teams`, `PATCH`/`DELETE /api/teams/[id]` (session, `refuseCrossSite`, `TEAM_WRITES` 10 a minute per user, 20 teams each, 404 for another owner's team); members are resolved on osu! inside `osuBudget` and each keeps a profile snapshot read at most one member per page view (6 hours fresh, `src/services/team-view.ts`); draft steps live in `?steps=` (`src/utils/team-draft.ts`), TB slots reserved.
- Sign-in belongs to the haruhime.moe hub: `src/lib/auth.ts` reads the hub's session with next-kit's `createSessionReader` (zero writes; read-only on `identity`). `/signin` and `requireUser` redirect to the hub's `/api/signin/osu?next=<absolute train URL>`. Sign-out is `POST /api/signout` (`src/lib/signout.ts`).
- "Delete my train data" (`DELETE /api/account`, 3 an hour) deletes the notes, the owned collections and the notes counters; map ratings aren't personal and stay. The hub's fan-out (`/api/internal/account/[op]`, Bearer `ACCOUNT_FANOUT_SECRET`) exports and deletes the same.
- Training (`/training`, `src/services/training-*.ts`, `practice.ts`): pools parsed by `src/utils/pool-text.ts` (max 40 maps, 20 saved per player), fitted by `src/utils/training-fit.ts` (FM is the better of NM and HD); practice refresh calls `getBeatmapUserScores` per map through `osuBudget.gate(userSubject)`, skips maps checked in the last 10 minutes and stops partial when the gate says no.
- `USER_ID_REFERENCES` is empty: train keys people by osu! ID.
- Scout: `/scout/<a>/vs/<b>` is two `loadProfileWithSamples` calls (two lookups) into `compareProfiles`. Matches: `loadMatch` (`src/services/matches.ts`) caches in `match_cache` (TTL 30 days on `fetchedAt`; finished matches never refetched, unfinished after 60 s, 10 pages max, `osuBudget` per page); costs come from `@haruhimemoe/osu/match` `matchCosts`, never re-implemented.

- Map catalog (maps slice): `runCatalog` (`src/services/catalog.ts`) walks osu!'s search per status from `catalog_cursor` under `osuBudget.gate("catalog")` (20 a minute), at most 100 downloads a run, and stores NM/HD/HR/DT rows in `map_catalog`; `POST /api/internal/catalog` (Bearer `CATALOG_SECRET`, 404 while unset; cron every 10 minutes suggested) and `bun run catalog` run it.
- Score sources (sources slice): profiles read pinned, best and recent inline, store every score in `player_scores`, rate at most 20 new maps a view, and keep a `read_jobs` row; `runReads` (`src/services/read-jobs.ts`) steps each `ScoreSource` (`src/services/score-sources/`, order in `SCORE_SOURCE_IDS`; osu! most played then per-map user scores, so loved and graveyard plays come in; `enslow.ts` is the null slot for the enslow score DB) under `osuBudget.gate("reads")`, 20 calls and 40 downloads a run, then rates the maps. A job's `checked` map drops entries older than `MAP_RECHECK_MS` each run. Coolify scheduled task, every minute: `curl -fsS -X POST -H "Authorization: Bearer $READS_SECRET" https://train.haruhime.moe/api/internal/reads` (404 while `READS_SECRET` is unset); `bun run reads` runs one pass. `GET /api/read/<osuId>` is the progress the profile's `ReadProgressSlot` polls; over the lookup limit a profile is built from stored scores instead of Busy.
- Periods: `/training/periods` and `/training/periods/<id>` (`src/services/periods.ts`, `period-sessions.ts`, `period-view.ts`, `index-snapshots.ts`); `POST /api/periods`, `PATCH`/`DELETE /api/periods/[id]`, `POST /api/periods/[id]/sessions`, `PATCH`/`DELETE` on `.../sessions/[sessionId]` (session, `refuseCrossSite`, 8 KB bodies, strict `src/schemas/periods.ts`, `PERIOD_WRITES` 30 a minute per user, 404 for another owner's rows, 20 periods each, 500 sessions a period, deleting a period deletes its sessions); days are `YYYY-MM-DD` strings in the `tz` cookie's zone (`src/utils/streaks.ts`); `/me` (`PeriodsSlot`) and the period page upsert that day's `index_snapshots` row, a new period keeps the latest snapshot as `startIndex` (else the first snapshot from its start).

## 10. Commits and PRs

- Conventional Commits. Before pushing: `bun run check && bun run typecheck && bun run test && bun run standards && SKIP_ENV_VALIDATION=true bun run build`.
- When a change affects conventions, update this file in the same PR.
