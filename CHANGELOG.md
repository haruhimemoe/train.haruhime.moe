# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- osu! sign-in through the haruhime.moe hub.
- Skill profiles at `/me` and `/u/<username>`: pinned, best and recent scores, difficulty after
  mods from rosu-pp, and `@haruhimemoe/analysis`'s per-skill rating, peak, spread, outliers and
  confidence, plus per-mod-bucket reads.
- Notes on `/me`: off days to leave out, mod buckets whose chokes don't count, and a self-rating
  per skill shown next to what scores say.
- "Delete my train data" on `/account`, and the hub's account export and delete fan-out.
- train's own brand (hue 235): icons, link preview image and `/brand` from `@haruhimemoe/brand`.
- Scout (`/scout/<a>/vs/<b>`): two players compared skill by skill and mod by mod; match costs (`/matches/<id>`) with four formulas, warmups, team totals and map wins.

### Changed

- Pinned scores come from `@haruhimemoe/osu`'s client, and train's copy from the `train` catalog of `@haruhimemoe/messages`.
- Next.js 16.5.3, past the security advisory.

[unreleased]: https://github.com/haruhimemoe/train.haruhime.moe/commits/main
