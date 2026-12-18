/**
 * @file scripts/preload.ts
 * @desc Preload for scripts run with Bun outside Next.js: loads "server-only" as an empty
 *       module (it throws outside React Server Components), as vitest's alias does.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** The slice of Bun's plugin API used here (no bun types are installed). */
type Build = {
  onLoad: (options: { filter: RegExp }, load: () => { contents: string; loader: "js" }) => void;
};
type BunGlobal = { plugin: (plugin: { name: string; setup: (build: Build) => void }) => void };

const { Bun } = globalThis as unknown as { Bun: BunGlobal };

Bun.plugin({
  name: "server-only",
  setup: (build) => {
    build.onLoad({ filter: /[\\/]server-only[\\/]index\.js$/ }, () => ({
      contents: "",
      loader: "js",
    }));
  },
});
