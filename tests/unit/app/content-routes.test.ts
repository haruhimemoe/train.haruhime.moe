/**
 * @file tests/unit/app/content-routes.test.ts
 * @desc /legal: each page and its .md mirror prerender exactly the registry, every .md answers 200 text/markdown with the title as its H1 and the legal blocks as real Markdown, unknown slugs answer 404, and the rewrites map each .md URL to its route.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { contentRewrites } from "@haruhimemoe/next-kit/docs";
import { describe, expect, it } from "vitest";
import * as md from "@/app/legal/[slug]/md/route";
import * as page from "@/app/legal/[slug]/page";
import { CONTENT } from "@/constants/content";
import nextConfig from "../../../next.config";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) }) as never;
const slugs = CONTENT.entries.legal.map((e) => ({ slug: e.slug }));

describe("/legal", () => {
  it("prerenders exactly the registry, nothing else", () => {
    expect(page.dynamicParams).toBe(false);
    expect(page.generateStaticParams()).toEqual(slugs);
    expect(md.dynamic).toBe("force-static");
    expect(md.dynamicParams).toBe(false);
    expect(md.generateStaticParams()).toEqual(slugs);
  });

  it.each(CONTENT.entries.legal.map((e) => [e.slug, e.title] as const))(
    "serves %s.md as text/markdown",
    async (slug, title) => {
      const response = await md.GET(
        new Request(`https://train.haruhime.moe/legal/${slug}.md`),
        params(slug),
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toMatch(/^text\/markdown/);
      const body = await response.text();
      expect(body.startsWith(`# ${title}\n\n`)).toBe(true);
      expect(body).not.toMatch(/<[A-Z]/);
    },
  );

  it.each(["__proto__", "nope"])("404s %j", async (slug) => {
    const response = await md.GET(new Request("https://train.haruhime.moe/"), params(slug));
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("Not found.\n");
    await expect(page.default(params(slug))).rejects.toMatchObject({
      digest: expect.stringMatching(/^NEXT_HTTP_ERROR_FALLBACK;404/),
    });
  });

  it("renders the privacy page's processors as Markdown", async () => {
    const response = await md.GET(
      new Request("https://train.haruhime.moe/legal/privacy.md"),
      params("privacy"),
    );
    const body = await response.text();
    expect(body).toContain("MongoDB Atlas");
    expect(body).not.toContain("<Processors");
  });
});

it("rewrites the .md URLs to their routes", async () => {
  expect(await nextConfig.rewrites?.()).toEqual(contentRewrites());
});
