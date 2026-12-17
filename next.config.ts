/**
 * @file next.config.ts
 * @desc Next.js config: MDX page extensions (the legal pages, with ui's remark plugin for code
 *       fence meta, GitHub-style callouts and heading ids), strict mode, unoptimized images (we
 *       never transform or proxy an image), security headers on every route (no framing, no
 *       MIME sniffing, a trimmed Referer, and a CSP whose img-src allows https: for osu!
 *       avatars; no plugins, foreign <base> or off-site form posts), no X-Powered-By,
 *       rosu-pp-js kept out of the bundle (WebAssembly read from its own folder), and the legal
 *       pages' .md URLs rewritten to their Markdown routes (next-kit's contentRewrites).
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { contentRewrites } from "@haruhimemoe/next-kit/docs";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const withMDX = createMDX({
  extension: /\.mdx?$/,
  // Turbopack only takes MDX plugins as a module name plus serializable options.
  options: { remarkPlugins: ["remark-gfm", ["@haruhimemoe/ui/remark", { mdxExports: true }]] },
});

/** frame-ancestors (with X-Frame-Options for older browsers) stops clickjacking. */
const CSP = [
  "frame-ancestors 'none'",
  "img-src 'self' data: https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** Sent on every route. */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: CSP },
];

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  serverExternalPackages: ["rosu-pp-js"],
  async rewrites() {
    return contentRewrites();
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default withNextIntl(withMDX(nextConfig));
