/**
 * @file src/components/insights/TimeZoneCookie.tsx
 * @desc Sets the tz cookie to the browser's time zone, then refreshes once so the server counts plays in it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The zone the server used. */
export type TimeZoneCookieProps = { current: string };

/**
 * @function TimeZoneCookie
 * @param props {TimeZoneCookieProps} the zone the page was counted in
 * @returns {null} nothing; it only sets the cookie
 */
export const TimeZoneCookie = ({ current }: TimeZoneCookieProps) => {
  const router = useRouter();
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const saved = document.cookie.match(/(?:^|; )tz=([^;]*)/)?.[1];
    // Refresh only when the cookie changes, so a zone the server spells differently can't loop.
    if (!zone || zone === current || saved === encodeURIComponent(zone)) return;
    // biome-ignore lint/suspicious/noDocumentCookie: one plain preference cookie
    document.cookie = `tz=${encodeURIComponent(zone)}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }, [current, router]);
  return null;
};
