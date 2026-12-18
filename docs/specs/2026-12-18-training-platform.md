# Training platform spec (2026-12-18)

train.haruhime.moe grows from a skill profile into an osu! standard training platform. Five slices: **maps**, **insights**, **scout**, **training**, **teams**. They run in parallel after a shared **foundation** lands on `main`. Every decision below is final; slices don't reopen it.

Ground rules for every slice: AGENTS.md applies in full (file headers, arrow functions, files under ~250 lines, `utils/` pure, `server-only` on server modules, no client import of the `@haruhimemoe/osu` root, free every rosu object, tests first, no network in tests, every API route has a permissions test, no em dashes in copy). No new dependencies. Charts are plain SVG/CSS.

## 0. What already exists (read before building)

- Profile: `getPlayerProfile` (`src/services/profile.ts`) fetches pinned/best/recent via `fetchScores`, rates maps through `getDemands` (`map_demands` cache, 120 new maps a request), builds samples (`src/utils/samples.ts`) and `buildProfile`.
- `@haruhimemoe/analysis` (file link): `SKILLS = [aim, speed, stamina, accuracy, reading, precision]`, `demand(map, mods)`, `execution`, `buildProfile(samples, options) -> Result<Profile>`, `fitMap`, `fitPool(profile, inputs) -> MapFit[]` (sorted by load), `practicePlan(profile, inputs) -> Partial<Record<Skill, MapFit[]>>`, `bucketOf`, `BUCKETS`.
- `@haruhimemoe/osu` 0.11.0: `getMatch(match, { beforeCall, maxPages })`, `getBeatmaps(ids, …)` (50 per call), `getBeatmapsets(ids, …)`, `getUserScores`, `getBeatmapUserScores`, `getBeatmap`, and in `@haruhimemoe/osu/match`: `listGames`, `gameWinner`, `mapWins`, `isTeamGame`, `matchCosts(match, { formula, warmups })` with formulas `bathbot | osuplus | flashlight | elitebotix`. **Match cost math already exists there; we reuse it, analysis does not duplicate it.**
- The 0.11.0 client has **no beatmapset search**. Foundation adds a narrow server-only search in train (section F4).
- Budgets: `osuBudget.gate(subject)` (50/min global, 20/min per IP). Bearer guard: next-kit `refuseWithoutBearer` (`@haruhimemoe/next-kit/server`, `machine-auth`).
- pools.haruhime.moe: `GET /api/pools/[id]` returns a built pool for the caller (public pools readable anonymously). No versioned public read API beyond `/api/v1/me`. Training imports public pools from `GET https://pools.haruhime.moe/api/pools/<id>`.

## F. Foundation (one PR, lands first, owned by the orchestrator)

### F1. `@haruhimemoe/analysis` additions

New files in `/Users/david/Documents/dev/haruhimemoe/analysis/src`, exported from `index.ts`, each with unit tests, built with `bun run build`, then re-copied into train's `node_modules` (dev quirk). All pure, no I/O, arrow functions.

`classify.ts` (map skill catalog):

```ts
export const MAP_CATEGORIES = ["aim", "speed", "stamina", "accuracy", "reading", "precision", "tech"] as const;
export type MapCategory = (typeof MAP_CATEGORIES)[number];
export type MapClass = {
  primary: MapCategory;            // "tech" when no skill leads by MIX_MARGIN
  secondary: Skill | null;         // runner-up skill, null when primary is the only one above MIN_SHARE
  shares: Record<Skill, number>;   // demand(map, mods) per skill / sum, sums to 1 (0 when all zero)
};
export const MIX_MARGIN = 0.08;    // primary share must beat runner-up by this, else "tech"
export const MIN_SHARE = 0.12;
export const classifyMap = (map: MapDemand, mods?: readonly string[]): MapClass;
```

Rule: compute `demand(map, mods)`, normalise to shares. Highest share wins; if `top - second < MIX_MARGIN`, primary is `"tech"` and secondary is the top skill. Low sliderFactor (< 0.85) with aim leading also yields `"tech"` (slider-heavy maps read as tech, not aim).

`frequency.ts` (play frequency, used by insights):

```ts
export type PlayTimes = { playedAt: string; mods: readonly string[]; stars: number; lengthSec: number; mapper?: string; beatmapId: number }[];
export type Frequency = {
  byWeekdayHour: number[][];                 // [7][24], weekday 0 = Monday, in the given timeZone
  perWeek: { weekStart: string; plays: number }[]; // ISO date of Monday, oldest first, gaps filled with 0
  modShare: Partial<Record<Bucket, number>>; // shares summing to 1
  stars: { from: number; to: number; count: number }[]; // 0.5 star bins from 0 to max
  lengths: { from: number; to: number; count: number }[]; // 60 s bins
  mappers: { name: string; plays: number }[]; // top 10 by plays, ties by name
};
export const playFrequency = (plays: PlayTimes, options: { timeZone: string; now: Date; weeks?: number /* default 26 */ }): Frequency;
```

`trend.ts` (per-skill detail, used by insights):

```ts
export type SkillDriver = { scoreId: number; beatmapId: number; mods: string[]; value: number; weight: number };
export type SkillTrendPoint = { month: string /* YYYY-MM */; value: number; samples: number };
export const skillDrivers = (samples: readonly Sample[], skill: Skill, options: { now: Date; top?: number /* 8 */ }): SkillDriver[];
export const skillTrend = (samples: readonly Sample[], skill: Skill): SkillTrendPoint[]; // monthly top-average of execution values
```

`compare.ts` (scout):

```ts
export type Edge = { a: number; b: number; diff: number; favours: "a" | "b" | "even" }; // even when |diff| / max < 0.03
export type Comparison = {
  skills: Record<Skill, Edge>;               // ratings
  buckets: Partial<Record<Bucket, Edge>>;    // bucket stars x accuracy, only buckets both played
  maps?: { key: string; edge: Edge }[];      // when a pool is given: 1 / load per player
};
export const compareProfiles = (a: Profile, b: Profile, pool?: readonly FitInput[]): Comparison;
```

`team.ts` (teams, drafting):

```ts
export type Member<P extends string = string> = { id: P; profile: Profile };
export type TeamProfile = {
  skills: Record<Skill, { best: number; mean: number; holder: string }>; // best rating and who holds it
  buckets: Partial<Record<Bucket, { best: number; holder: string }>>;
  weak: Skill[];                             // skills where best < team mean of bests by 10%+
};
export const teamProfile = (members: readonly Member[]): TeamProfile;

export type Assignment<K extends string = string> = { key: K; players: string[]; load: number }; // load = mean load of chosen
export const assignPlayers = <K extends string>(
  members: readonly Member[], pool: readonly FitInput<K>[], options: { perMap: number /* players per map, 1 to 4 */; maxShare?: number /* cap on maps per player as share of pool, default 0.6 */ },
): Assignment<K>[];
// Greedy over maps ordered hardest first: pick the perMap members with lowest fitMap load,
// skipping members past maxShare; ties by member order. Deterministic.

export type MapEdge<K extends string = string> = { key: K; ours: number; theirs: number; edge: number }; // edge = theirs - ours (lower load wins), positive favours us
export type DraftStep<K extends string = string> = { side: "us" | "them"; action: "ban" | "pick"; key: K };
export type DraftAdvice<K extends string = string> = {
  edges: MapEdge<K>[];                       // every open map, best for us first
  ban: K | null;                             // our best ban: max theirs-favoured edge among open maps
  pick: K | null;                            // our best pick: max edge among open maps
};
export const draftAdvice = <K extends string>(
  us: readonly Member[], them: readonly Member[], pool: readonly FitInput<K>[],
  options: { perMap: number; taken?: readonly DraftStep<K>[]; reserved?: readonly K[] /* e.g. TB */ },
): DraftAdvice<K>;
```

Team load per map = mean of the `perMap` lowest member loads (same picks as assignPlayers on one map). Non-finite loads count as 2.

Version: bump analysis to the next minor in its CHANGELOG; do not publish.

### F2. Messages overlay

- `src/messages/overlay.json` (starts as `{}` plus foundation keys under `"train"`). Shape: `{ "train": { "maps": {}, "insights": {}, "scout": {}, "training": {}, "teams": {} } }`. Each slice owns exactly one key under `train` named after itself and edits nothing else. Components use `useTranslations("train.<slice>")`.
- `src/utils/merge-messages.ts`: pure `deepMerge(base, overlay)` (objects merge, leaves from overlay win). Unit-tested (behaviour that can break).
- `src/i18n/request.ts`: wrap the app loader: `app: async (locale) => deepMerge(await messagesLoader("train")(locale), overlay)`. Overlay is English only; other locales fall back through next-intl's default handling to English keys via the same merge.
- `tests/setup/components.ts`: after `loadMessages`, `intl.messages = deepMerge(intl.messages, overlay)`.
- Later the overlay is upstreamed into the `train` catalog of `@haruhimemoe/messages`; not now.

### F3. Nav, layout, models

- `navLinks` in `src/constants/site.ts`: Home, Profile (`/me`), Maps (`/maps`), Scout (`/scout`), Matches (`/matches`), Train (`/training`), Teams (`/teams`). Labels live in the overlay at `train.nav.*` (foundation owns `train.nav`). The command palette and footer read the same list.
- `src/constants/db.ts` gets every new collection name now (slices only add indexes in `src/lib/db-indexes.ts`, one block each, appended in slice order to avoid conflicts): `map_catalog`, `catalog_cursor`, `match_cache`, `saved_pools`, `pool_practice`, `teams`.
- `src/services/profile.ts` exports `getProfileWithSamples(username)` returning `{ profile, samples, user, pending }` so insights/scout/training/teams share one score fetch. Existing `getPlayerProfile` calls it.
- `src/components/layout/Tabs` not needed: use ui's tabs component for `/u` and `/me` sections; foundation adds a `ProfileSections` shell with a slot per slice (`skills` existing, `insights` empty, `maps-for-you` empty) so slices fill a slot instead of editing `ProfileView`.
- `src/lib/osu-search.ts` (F4).
- Privacy: foundation adds one paragraph to `privacy.mdx` and `legal-site.ts` listing new stored data (saved pools, practice records, teams: osu! ids and beatmap ids only; match cache; map catalog not personal), bumps `lastUpdated`. Account delete/export (`src/services/account.ts`, fan-out) covers `saved_pools`, `pool_practice`, `teams` by `ownerId`; foundation wires it with empty collections and tests.

### F4. Beatmapset search

`src/lib/osu-search.ts` (`server-only`): `searchBeatmapsets({ status, cursor, sort }, beforeCall) -> { sets: OsuBeatmapsetRow[]; cursor: string | null }`. Calls `GET https://osu.ppy.sh/api/v2/beatmapsets/search?m=0&s=<ranked|loved|graveyard|pending>&sort=updated_desc&cursor_string=<cursor>`, using a client-credentials token fetched with `OSU_CLIENT_ID/OSU_CLIENT_SECRET` (cached in memory until expiry, `public` scope), zod-validated, `beforeCall` before each call. 15 s timeout. Marked temporary in AGENTS.md section 1: move into `@haruhimemoe/osu` as `searchBeatmapsets` at its next release.

Foundation gate: `bun run check && bun run typecheck && bun run test && SKIP_ENV_VALIDATION=true bun run build`, commit `feat: training platform foundation`.

## 1. maps (map skill catalog)

**Routes**
- `GET /maps` (public page): filters as search params: `skill` (MapCategory), `status` (ranked|loved|graveyard|pending), `stars` (`min-max`, 0.5 steps), `length` (`short` <90 s, `mid` 90 to 180, `long` 180 to 300, `marathon` >300), `mods` (NM|HD|HR|DT; DT/HR rows use their mod-rated entry), `page`. 50 rows a page, ui `Table`, each row: artist - title [version], mapper, stars, length, BPM, primary/secondary skill badges, link to `https://osu.ppy.sh/beatmaps/<id>`.
- `POST /api/internal/catalog` (cron/service): `refuseWithoutBearer` with `CATALOG_SECRET` (new optional env in `src/env.ts`; route 404s when unset). Body `{ status?: ..., maxCalls?: number }` (default 20, max 40). Walks search pages from the stored cursor, rates new beatmaps, stores, returns `{ processed, rated, skipped, cursor, done }`.
- Script `scripts/catalog.ts` (`bun run catalog [--status loved] [--calls 40]`): same service, local env, prints progress.

**Collections**
- `map_catalog`: `{ _id: "<beatmapId>:<modsKey>", beatmapId, setId, status, artist, title, version, mapper, mods: string[], bucket, stars, lengthSec, bpm, ar, od, cs, class: MapClass, updatedAt }`. Each beatmap stored for NM, HR, DT (HD shares NM demand; the `mods` filter maps HD to NM rows with a reading boost already in `demand`, so HD rows are classified via `classifyMap(map, ["HD"])` on the NM demand, no extra download). Indexes: `{ "class.primary": 1, status: 1, stars: 1 }`, `{ bucket: 1, stars: 1 }`, `{ lengthSec: 1 }`, `{ beatmapId: 1 }`.
- `catalog_cursor`: `{ _id: status, cursor, pages, updatedAt, done }`.

**Service** `src/services/catalog.ts`: `runCatalog({ status, maxCalls, now })`. Per page: filter `mode === "osu"` beatmaps; skip ids already in `map_catalog` (unless `last_updated` newer); download `.osu` via existing `osu-files.ts` (counts against nothing on the API, but cap 6 concurrent and 100 downloads a run); rate with `difficulty.ts` for NM/HR/DT; `classifyMap`; upsert. Store cursor after each page so a crash resumes.

**Budgets**: each search page calls `osuBudget.gate("catalog")` (global bucket shared with users). Run stops when `maxCalls` used or gate says no; leaves at least 30/min for users by gating catalog calls with a separate per-subject cap of 20/min. Cron cadence suggestion: every 10 minutes (documented, not deployed).

**Analysis**: `classifyMap`, `demand`, `MapDemandSchema`.

**Messages**: `train.maps.*`.

**/me block**: "Maps for your weak skill" in the `maps-for-you` slot: lowest-rated skill with confidence >= 0.3; query `map_catalog` for `class.primary = skill`, stars within the player's bucket stars +/- 0.4, sort by stars asc, 10 rows; `fitMap` each and keep playable/stretch.

**Acceptance**
- Running the service twice with a mocked search resumes from the stored cursor and never re-rates a stored map.
- Bearer route: 401 without token, 404 when `CATALOG_SECRET` unset, 200 with it (integration test).
- `/maps` filters combine and paginate; empty result shows a plain message.
- Budget exhausted mid-run returns `done: false` with the cursor saved.
- `classifyMap` unit tests cover each primary and the tech fallback.

## 2. insights (skill breakdown and play frequency)

**Routes**: sections on `/u/[username]` and `/me` via the `insights` slot: "Skills in detail" and "When you play". Optional `?skill=<skill>` opens one skill's detail.

**Data**: from `getProfileWithSamples` (no new osu! calls). Mapper names: from the score's `beatmapset.creator` already in the score payload; foundation's samples carry `mapper` alongside (insights adds it to a parallel `PlayTimes` build in `src/utils/play-times.ts`).

**Analysis**: `skillDrivers`, `skillTrend`, `playFrequency` (timeZone: `Intl` resolved from a `tz` cookie set client-side, default UTC).

**UI** (`src/components/insights/`): per skill, a driver table (map, mods, value) and a monthly trend line (SVG polyline, `role="img"`, `<title>` and a visually hidden table of values). Heatmap 7x24 grid of cells with `aria-label` counts; plays per week bars; mod share stacked bar with legend; star and length histograms; top mappers list. Colours from ui theme vars only.

**Collections**: none.

**Messages**: `train.insights.*`.

**Acceptance**
- `playFrequency` tested across a DST change in America/Los_Angeles and for empty input.
- `skillTrend` months ordered, gaps omitted.
- Every chart has a text alternative (component test asserts the hidden table exists for one chart, not markup detail).
- No extra osu! calls compared with the current profile (service test counts gate calls).

## 3. scout (opponent scouting and match costs)

**Routes**
- `/scout` form (two usernames, optional pool id). Submits to `/scout/[a]/vs/[b]` (`?pool=<savedPoolId>` optional).
- `/scout/[a]/vs/[b]`: two `getProfileWithSamples` calls (each through `osuBudget` and `profileLookups`, so a scout costs two lookups). Skill-by-skill table with both ratings and who is favoured, bucket-by-bucket table, and with a pool, per map edge.
- `/matches` form (mp link or id) and `/matches/[matchId]`.

**Match costs**: `getMatch(id, { beforeCall: () => osuBudget.gate(ipSubject), maxPages: 10 })`, then `matchCosts(match, { formula, warmups })` from `@haruhimemoe/osu/match`. Default formula `bathbot`; a select offers all four. Page shows per player cost sorted desc, team (red/blue) totals and map wins via `mapWins`, 1v1 when not `isTeamGame`. Page documents the Bathbot formula in plain words: per game, each player's score divided by the game's median score; per player the mean of those ratios; times the participation bonus exactly as `osu/src/match/cost.ts` implements it (the page text is copied from that file's doc comment, and a unit test pins one known match fixture to known costs). No analysis duplication.

**Collections**: `match_cache`: `{ _id: matchId, match, fetchedAt, finished }`, TTL index on `fetchedAt` 30 days; unfinished matches refetched after 60 s.

**Analysis**: `compareProfiles`.

**Messages**: `train.scout.*` (covers scout and matches pages).

**Acceptance**
- Scout page with a busy budget shows the busy notice, not an error.
- Match fixture renders costs equal to `matchCosts` output; warmups param changes results.
- Invalid match id shows not found; cached finished match causes zero osu! calls.
- `compareProfiles` tests: even threshold, bucket missing on one side.

## 4. training (tournament training)

**Routes**
- `/training`: import form. Input either a pool text (lines `NM1 1234567` or `NM1 https://osu.ppy.sh/b/1234567`; slots NM, HD, HR, DT, FM, TB with numbers) or a pools.haruhime.moe url/id.
- `/training/[poolId]`: for the signed-in player (anonymous sees import preview with fit for a typed username): table per slot with fit verdict, load, limiting skill (`bottleneck`), then `practicePlan` grouped by skill, ordered by load.
- `POST /api/training/pools` (session, `refuseCrossSite`, 10/min per user): saves a pool. `DELETE /api/training/pools/[id]`. `POST /api/training/pools/[id]/refresh` (5/min per user): practice refresh.

**Pool import**: text parsed by pure `src/utils/pool-text.ts` (zod, max 40 maps). Pools url: `GET https://pools.haruhime.moe/api/pools/<id>` (public only, 10 s timeout, zod), slots from its maps. Beatmap metadata via `getBeatmaps(ids)` (1 call per 50), demands via `getDemands` with each slot's mods (NM:[], HD:[HD], HR:[HR], DT:[DT], FM:[] and FM:[HD]... FM uses the better of NM and HD fit, TB:[]).

**Collections**
- `saved_pools`: `{ _id, ownerId, name, source: "text" | "pools", sourceId?, maps: { slot, beatmapId, mods }[], importedAt }`. Index `{ ownerId: 1, importedAt: -1 }`. Max 20 per user.
- `pool_practice`: `{ _id: "<poolId>:<beatmapId>", poolId, ownerId, best: { score, accuracy, mods, playedAt } | null, attempts, checkedAt }`. Index `{ poolId: 1 }`, `{ ownerId: 1 }`.

**Practice tracking**: refresh calls `getBeatmapUserScores(beatmapId, osuId, { beforeCall })` per map, skipping maps checked in the last 10 minutes, stopping when the gate says no (partial refresh reported). Only scores after `importedAt` count.

**Analysis**: `fitPool`, `practicePlan`, `fitMap`.

**Messages**: `train.training.*`.

**Acceptance**
- Text parser: slots, links, bad lines reported by line number.
- Save/delete/refresh: 401 signed out, 403 for another user's pool, cross-site refused.
- Refresh with budget exhausted keeps earlier results and says partial.
- Account delete removes the user's pools and practice.

## 5. teams (team analysis and drafting)

**Routes**
- `/teams`: signed-in list of saved teams + create form (name, 2 to 8 osu! usernames).
- `/teams/[id]`: team profile (coverage table: per skill best rating and holder, weak skills), with a saved pool selector: slot assignment table from `assignPlayers` (`perMap` default 2 for team size >= 4 else 1).
- `/teams/[id]/draft?opponent=<teamId>&pool=<poolId>`: pick/ban advisor and simulator. The simulator is a client component holding `taken: DraftStep[]` in the URL (`?steps=us-ban-NM1,them-pick-DT2`) so it is shareable and server-rendered; each step re-runs `draftAdvice` on the server page. TB is `reserved`.
- `POST /api/teams`, `PATCH /api/teams/[id]`, `DELETE /api/teams/[id]` (session, cross-site, 10/min per user). Opponent teams are teams with `kind: "opponent"`.

**Data**: member profiles via `getProfileWithSamples`, cached per request; a team page with 8 members costs up to 8 profile lookups, so member profiles are cached in `teams.members[].snapshot` (`{ profile, takenAt }`) for 6 hours and refreshed one member per page view when stale.

**Collections**: `teams`: `{ _id, ownerId, name, kind: "ours" | "opponent", members: { osuId, username, snapshot? }[], updatedAt }`. Index `{ ownerId: 1, updatedAt: -1 }`. Max 20 per user.

**Analysis**: `teamProfile`, `assignPlayers`, `draftAdvice`, `fitMap`.

**Messages**: `train.teams.*`.

**Acceptance**
- `assignPlayers` respects `perMap` and `maxShare`, deterministic on ties.
- `draftAdvice` never suggests a taken or reserved map; ban picks the most opponent-favoured map.
- Simulator URL round-trips steps; invalid step strings are ignored.
- Route permissions tested; account delete removes teams.

## 6. Order and ownership

1. Foundation (F1 to F4) on `main`.
2. Slices in parallel, each in its own worktree branch, touching only: its routes, `src/components/<slice>/`, `src/services/<slice>*.ts`, its block in `db-indexes.ts`, its key in `overlay.json`, its tests, its README Features line. Shared files beyond that are foundation-owned.
3. One review after all slices, then merge in order maps, insights, scout, training, teams.
