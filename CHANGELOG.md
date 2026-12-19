# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Skills follow `@haruhimemoe/analysis` 0.3.0, grouped in tiers: mechanics (aim, tapping), reading, and tourney (alt, tech, precision). Speed is now tapping, stamina is a tapping sub-skill, and OD only feeds precision. Profiles, sub-skills, `/maps`, training fits, teams and periods all use the new ids.
- Stored goals, session focus, claims, index snapshots, map classes and old `?skill=`/`?sub=` links with the old ids are mapped on read (speed to tapping, stamina to `tapping.stamina`, accuracy to `precision.highOd`) or dropped. Catalog rows and cached map shapes carry a `ratingVersion`; the catalog walk and background reads rate older rows again.

### Added

- Scout shows a play style verdict: skill and sub-skill shapes with each player's own level taken out, called similar only when the shapes really match.
- Map shapes read spaced streams, cut streams, odd bursts and mixed snaps for the alt and tech sub-skills.

### Fixed

- Read progress no longer shows "199 of 199" while the read is still finding maps: the total is marked as growing until the sources finish, the ETA leaves out maps already covered, and once a read has some history the ETA uses the pace it actually kept.

- Stamina is no longer named your weakest skill just because you mostly play short DT maps: its index is measured at the stars of the long maps it reads.
- Radar points no longer take keyboard focus without a name; use the table view for exact values.
- Read jobs drop map checks older than a day, and player name lookups on read jobs have an index.

### Added

- Skill index radar on `/u`, `/me` and `/scout` (0 to 100 per skill, table view, sub-skills toggle), an index column in the skill table, and the lowest skill picked by index.
- More plays on profiles: a background read pulls your most played maps and your scores on
  each (loved and graveyard too), with live progress ("Reading 40 of 120 maps") instead of
  the Busy notice.
- Sub-skills on `/u` and `/me` (one expandable block per skill: rating, index, scores and the maps behind each), read from map shapes in the `.osu` files train already downloads, and a sub-skill filter on `/maps` (`?sub=`).
- Profile charts reworked: map length in minutes with a 10m+ bin, plays per week from your first play (or per month), a labelled heatmap with a legend and busiest time, trend lines with axes, mod use as a labelled bar, and a profile header with avatar, scores read, usual stars and last played.
- Insights on `/u` and `/me`: skills in detail (`?skill=`, driver scores, monthly trend) and
  when you play (weekday by hour, plays per week, mod use, star and length histograms, top
  mappers), counted in the browser's time zone from a `tz` cookie.
- osu! sign-in through the haruhime.moe hub.
- Skill profiles at `/me` and `/u/<username>`: pinned, best and recent scores, difficulty after
  mods from rosu-pp, and `@haruhimemoe/analysis`'s per-skill rating, peak, spread, outliers and
  confidence, plus per-mod-bucket reads.
- Notes on `/me`: off days to leave out, mod buckets whose chokes don't count, and a self-rating
  per skill shown next to what scores say.
- "Delete my train data" on `/account`, and the hub's account export and delete fan-out.
- Tournament training at `/training`: import a pool, see per-map fit and a practice plan, save pools and track practice.
- train's own brand (hue 235): icons, link preview image and `/brand` from `@haruhimemoe/brand`.
- Map skill catalog: `/maps` sorts ranked, loved, graveyard and pending maps by the skill they ask for most, filled by `POST /api/internal/catalog` (Bearer `CATALOG_SECRET`) or `bun run catalog`; `/me` suggests maps for your weakest skill.
- Scout (`/scout/<a>/vs/<b>`): two players compared skill by skill and mod by mod; match costs (`/matches/<id>`) with four formulas, warmups, team totals and map wins.
- Teams at `/teams`: saved teams and opponents, skill coverage and weak spots, pool slot
  assignment, and a pick and ban advisor with a draft simulator at `/teams/<id>/draft`.
- Training periods at `/training/periods`: a block of practice with dates, goals and an optional saved pool or tournament, a session log, a session calendar, streaks and each goal's skill index change since the start; the active one shows on `/me`.

### Changed

- Pinned scores come from `@haruhimemoe/osu`'s client, and train's copy from the `train` catalog of `@haruhimemoe/messages`.
- Next.js 16.5.3, past the security advisory.

### Fixed

- The weak-skill map picks on `/me` have their own `map_catalog` index (skill, bucket, stars).

[unreleased]: https://github.com/haruhimemoe/train.haruhime.moe/commits/main
