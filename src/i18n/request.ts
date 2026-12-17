/**
 * @file src/i18n/request.ts
 * @desc next-intl's request config through next-kit: the shared ui and common catalogs from
 *       @haruhimemoe/messages, then train's own messages (src/messages/en.json, under "train").
 *       train's copy lives in the repo until @haruhimemoe/messages has a train catalog; every
 *       locale reads the English copy until then.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { LOCALES, messagesLoader } from "@haruhimemoe/messages";
import { createRequestConfig, readRequestLocale } from "@haruhimemoe/next-kit/i18n/next-intl";
import train from "@/messages/en.json";

/** The locales and the default. */
export const LOCALE_CONFIG = { locales: LOCALES, defaultLocale: "en" };

export default createRequestConfig({
  config: LOCALE_CONFIG,
  packages: [messagesLoader("ui"), messagesLoader("common")],
  app: async () => ({ train }),
  request: readRequestLocale,
});
