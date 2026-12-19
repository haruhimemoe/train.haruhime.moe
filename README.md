# train.haruhime.moe

See what your osu! scores say about your skills at **https://train.haruhime.moe**. train reads your pinned, best and recent scores, works out what each map asks for after mods, and shows a rating for each skill (aim and tapping, reading, and the tourney skills alt, tech and precision) with how sure it is, plus how you do in each mod bucket.

Not affiliated with or endorsed by ppy Pty Ltd.

## Features

- **Profiles:** `/me` for you once signed in, `/u/<username>` for anyone. Per skill: rating, peak, spread, the scores left out as outliers, and a confidence. Per mod bucket: how many scores, typical stars and accuracy, and when you last played it.
- **Skill index:** every profile shows a radar of the six skills (and sub-skills once read) on one 0 to 100 scale: 50 means you handle what maps at your usual star rating ask for, 100 means twice that. Each chart has a table view. `/scout` overlays both players on the first player's scale.
- **Insights:** on every profile, each skill in detail (the scores that set it and a monthly trend) and when you play: a weekday by hour grid in your time zone, plays per week, mod use, star and length spread and the mappers you play most. Charts are plain SVG with axes and legends, each with a summary and a table for screen readers; long maps share a 10m+ bin and plays per week start at your first play.
- **More plays:** besides pinned, best and recent, train reads your most played maps and your scores on each in the background (loved and graveyard included). The profile shows how far it got and fills in as maps are rated.
- **Difficulty after mods:** every map is rated with the mods you played it with (rosu-pp, lazer rules) and kept, so a profile only computes maps it hasn't seen.
- **Notes:** days to leave out (an off day, a new tablet), mod buckets whose chokes don't count, and how you rate each skill yourself. Your own rating is shown next to what scores say; it never changes the numbers.
- **Maps:** `/maps` lists osu! standard maps (ranked, loved, graveyard, pending) by the skill they ask for most: aim, tapping, reading, alt, tech, precision, or mixed when no one skill leads. Filter by status, stars, length and mods; each map links to osu!. `/me` picks maps for your weakest skill near your usual stars, compared on a 0 to 100 skill index so no skill loses just for its units. Maps under 1 minute don't count toward tapping stamina.
- **Sub-skills:** each skill split into what the maps ask for (aim: jumps, flow, sliders, sharp angles; tapping: bursts, streams, deathstreams, stamina; reading: low AR, high AR, HD; alt: spaced streams, cut streams, odd bursts; tech: rhythm changes, mixed snaps, slider tech; precision: small circles, high OD), with a rating, a 0 to 100 index and the scores behind it. `/maps` filters by sub-skill once maps have them.
- **Tournament training:** `/training` imports a mappool (pasted slots like `NM1 1234567`, or a public pools.haruhime.moe link) and shows how each map fits you: load, verdict and the skill that limits you, then a practice plan by skill. Save up to 20 pools and check your best score on each map since import.
- **Teams:** `/teams` saves your team and opponents (2 to 8 players). Each team shows who holds each skill, weak spots and who should play each map of a saved pool. `/teams/<id>/draft` gives pick and ban advice against an opponent with a shareable step-through draft.
- **Training periods:** `/training/periods` sets a block of practice (dates, 1 to 6 skill or sub-skill goals, an optional saved pool or tournament). Log each session (minutes, focus, maps, notes, how it felt) and see a calendar, your current and longest streak, where your time went and how each goal's skill index moved since the start. `/me` shows the running period.
- **Accounts:** sign in with osu! through haruhime.moe. `/account` deletes your train notes once you type your username.
- **Scout and match costs:** `/scout` puts two players side by side per skill and mod. `/matches` reads any osu! multiplayer match and shows each player's match cost (Bathbot, osu!plus, Flashlight or Elitebotix), red and blue totals and map wins.

## Setup

To run your own copy you need Bun 1.4+, Node 24+, a MongoDB database and a checkout of [`@haruhimemoe/analysis`](https://github.com/haruhimemoe/analysis) next to this one (built with `bun run build`). Copy `.env.example` to `.env.local` and fill it in; [CONTRIBUTING.md](CONTRIBUTING.md) has the steps.

## Stack

Next.js 16 (App Router), React 19, TypeScript 7, Tailwind CSS v4 and MDX, on Bun. MongoDB with the official driver. Difficulty from rosu-pp-js (WebAssembly). Biome, Vitest and Lefthook.

## Packages

train uses these shared haruhime.moe packages:

- [`@haruhimemoe/analysis`](https://www.npmjs.com/package/@haruhimemoe/analysis): scores and maps after mods as samples, and the skill profile built from them (`buildProfile`), with the notes' schema.
- [`@haruhimemoe/next-kit`](https://www.npmjs.com/package/@haruhimemoe/next-kit): JSON route helpers and rate limits in MongoDB (`/server`), env parsing (`/env`), the MongoDB client and its indexes (`/mongo`), the hub session reader (`/auth`) and the signed-in marker and account store for the browser (`/auth-react`), the hub's account export and delete fan-out (`/account`), SEO and llms.txt (`/seo`), the web app manifest and service worker (`/pwa`), the content registry for the legal pages (`/docs`), the legal convention (`/legal`), and the fake env and in-memory MongoDB the tests use (`/testing`).
- [`@haruhimemoe/ui`](https://www.npmjs.com/package/@haruhimemoe/ui): the theme, tables, form fields, buttons, notices, the header, footer and page frame, the brand page, the MDX overrides (`/mdx`) and Markdown transforms (`/remark`).
- [`@haruhimemoe/osu`](https://www.npmjs.com/package/@haruhimemoe/osu): the server client for users and scores, and score shapes and links (`/shapes`), map lengths, stars and BPM as text (`/format`), and match costs and map wins (`/match`).
- [`@haruhimemoe/brand`](https://www.npmjs.com/package/@haruhimemoe/brand): what `/brand` shows (`/products`).
- [`@haruhimemoe/messages`](https://www.npmjs.com/package/@haruhimemoe/messages): the shared words (nav, account menu, common copy), through next-intl.

## For AI agents

Read [AGENTS.md](AGENTS.md) first; [CLAUDE.md](CLAUDE.md) layers on it. [llms.txt](llms.txt) maps the repo.

## License

MIT. See [LICENSE](LICENSE). Not affiliated with or endorsed by ppy Pty Ltd. osu! is a trademark of ppy Pty Ltd.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report a vulnerability through GitHub's [private vulnerability reporting](https://github.com/haruhimemoe/train.haruhime.moe/security/advisories/new), or by email as [SECURITY.md](SECURITY.md) describes.
