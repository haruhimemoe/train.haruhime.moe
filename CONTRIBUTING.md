# Contributing

Bug reports and fixes are welcome. For anything bigger than a fix, open an [issue](https://github.com/haruhimemoe/train.haruhime.moe/issues) first so we can agree on it.

Read [AGENTS.md](./AGENTS.md) before changing code. It has the layout, code style and data rules.

## Setup

Requires Bun 1.4+ and Node 24+.

```sh
# @haruhimemoe/analysis is linked from a sibling checkout until it is on npm:
git clone https://github.com/haruhimemoe/analysis ../analysis
(cd ../analysis && bun install && bun run build)
bun install
cp .env.example .env.local
bun run dev -- --port 3001
```

Profiles need MongoDB: set `MONGODB_URI` in `.env.local` (`mongodb://localhost:27017` with a local `mongod`) and the osu! app's client credentials: fill in the first four variables (each one has a comment in `.env.example`). `/u/<username>` works without signing in. Sign-in runs on the haruhime.moe hub, not here: train reads the hub's session from the `identity` database with the hub's `BETTER_AUTH_SECRET`, so signing in locally means running the hub too, on the same MongoDB, with `HUB_URL` pointing at it. Cookies ignore the port, so the hub on `localhost:3000` and train on `localhost:3001` share the session; the hub only sends you back to hosts on its list, so after signing in open `http://localhost:3001/me` yourself.

`bun install` also sets up a lefthook pre-commit hook that runs Biome on staged files.

## Making a change

1. Branch from `main` (`feat/<topic>`, `fix/<topic>`).
2. Write a failing test in `tests/`, make it pass, and keep commits small.
3. If people will see the change, update the copy that describes it in the same PR: the README, the legal pages or llms.txt. AGENTS.md section 7 lists them.
4. Run the full check before opening a PR:

   ```sh
   bun run check && bun run typecheck && bun run test:coverage && SKIP_ENV_VALIDATION=true bun run build
   ```

5. Open a PR using the template. CI must be green before merge.

Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`).

## Tests

`bun run test` runs three Vitest projects. Run one with `bun run test:unit`, `test:components` or `test:integration`.

- `tests/unit/`: pure code, in Node, with `TZ=America/Los_Angeles`.
- `tests/components/`: React components in jsdom.
- `tests/integration/`: route handlers and services against an in-memory MongoDB (next-kit's `startMemoryMongo`, mongodb-memory-server). The first run downloads the MongoDB binary.

Tests never reach the network. When a feature calls osu! or pools, msw stands in for it (`setupMsw` from `@haruhimemoe/next-kit/testing`).

`tests/unit/tooling/` checks the repo itself: pinned dependencies and actions, file headers and a doc comment on every export, file sizes, client imports, and the docs that list the packages.

## Scripts

| Script | What it does |
| --- | --- |
| `bun run dev` | Dev server |
| `bun run build` | Production build |
| `bun run check` / `check:fix` | Biome lint, format and import order |
| `bun run typecheck` | Route type generation, then `tsc` |
| `bun run test` | All Vitest projects |
| `bun run test:coverage` | Tests with v8 coverage; fails under 90% on `src/utils/` and `src/schemas/` |

CI runs the same checks, with `test:coverage` in place of `test`.
