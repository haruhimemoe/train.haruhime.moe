# train.haruhime.moe

See what your osu! scores say about your skills at **https://train.haruhime.moe**. train reads your pinned, best and recent scores, works out what each map asks for after mods, and shows a rating for each skill (aim, speed, accuracy and the rest) with how sure it is, plus how you do in each mod bucket.

Not affiliated with or endorsed by ppy Pty Ltd.

## Features

- **Profiles:** `/me` for you once signed in, `/u/<username>` for anyone. Per skill: rating, peak, spread, the scores left out as outliers, and a confidence. Per mod bucket: how many scores, typical stars and accuracy, and when you last played it.
- **Difficulty after mods:** every map is rated with the mods you played it with (rosu-pp, lazer rules) and kept, so a profile only computes maps it hasn't seen.
- **Notes:** days to leave out (an off day, a new tablet), mod buckets whose chokes don't count, and how you rate each skill yourself. Your own rating is shown next to what scores say; it never changes the numbers.
- **Tournament training:** `/training` imports a mappool (pasted slots like `NM1 1234567`, or a public pools.haruhime.moe link) and shows how each map fits you: load, verdict and the skill that limits you, then a practice plan by skill. Save up to 20 pools and check your best score on each map since import.
- **Accounts:** sign in with osu! through haruhime.moe. `/account` deletes your train notes once you type your username.

## Setup

To run your own copy you need Bun 1.4+, Node 24+, a MongoDB database and a checkout of [`@haruhimemoe/analysis`](https://github.com/haruhimemoe/analysis) next to this one (built with `bun run build`). Copy `.env.example` to `.env.local` and fill it in; [CONTRIBUTING.md](CONTRIBUTING.md) has the steps.

## Stack

Next.js 16 (App Router), React 19, TypeScript 7, Tailwind CSS v4 and MDX, on Bun. MongoDB with the official driver. Difficulty from rosu-pp-js (WebAssembly). Biome, Vitest and Lefthook.

## Packages

train uses these shared haruhime.moe packages:

- [`@haruhimemoe/analysis`](https://www.npmjs.com/package/@haruhimemoe/analysis): scores and maps after mods as samples, and the skill profile built from them (`buildProfile`), with the notes' schema.
- [`@haruhimemoe/next-kit`](https://www.npmjs.com/package/@haruhimemoe/next-kit): JSON route helpers and rate limits in MongoDB (`/server`), env parsing (`/env`), the MongoDB client and its indexes (`/mongo`), the hub session reader (`/auth`) and the signed-in marker and account store for the browser (`/auth-react`), the hub's account export and delete fan-out (`/account`), SEO and llms.txt (`/seo`), the web app manifest and service worker (`/pwa`), the content registry for the legal pages (`/docs`), the legal convention (`/legal`), and the fake env and in-memory MongoDB the tests use (`/testing`).
- [`@haruhimemoe/ui`](https://www.npmjs.com/package/@haruhimemoe/ui): the theme, tables, form fields, buttons, notices, the header, footer and page frame, the brand page, the MDX overrides (`/mdx`) and Markdown transforms (`/remark`).
- [`@haruhimemoe/osu`](https://www.npmjs.com/package/@haruhimemoe/osu): the server client for users and scores, and score shapes and links (`/shapes`).
- [`@haruhimemoe/brand`](https://www.npmjs.com/package/@haruhimemoe/brand): what `/brand` shows (`/products`).
- [`@haruhimemoe/messages`](https://www.npmjs.com/package/@haruhimemoe/messages): the shared words (nav, account menu, common copy), through next-intl.

## For AI agents

Read [AGENTS.md](AGENTS.md) first; [CLAUDE.md](CLAUDE.md) layers on it. [llms.txt](llms.txt) maps the repo.

## License

MIT. See [LICENSE](LICENSE). Not affiliated with or endorsed by ppy Pty Ltd. osu! is a trademark of ppy Pty Ltd.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report a vulnerability through GitHub's [private vulnerability reporting](https://github.com/haruhimemoe/train.haruhime.moe/security/advisories/new), or by email as [SECURITY.md](SECURITY.md) describes.
