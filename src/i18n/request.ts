/**
 * @file src/i18n/request.ts
 * @desc next-intl's request config through next-kit: the shared ui and common catalogs from
 *       @haruhimemoe/messages, then its "train" catalog.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
 */

import { LOCALES, messagesLoader } from "@haruhimemoe/messages";
import { createRequestConfig, readRequestLocale } from "@haruhimemoe/next-kit/i18n/next-intl";

/** The locales and the default. */
export const LOCALE_CONFIG = { locales: LOCALES, defaultLocale: "en" };

export default createRequestConfig({
  config: LOCALE_CONFIG,
  packages: [messagesLoader("ui"), messagesLoader("common")],
  app: messagesLoader("train"),
  request: readRequestLocale,
});
