/**
 * @file src/components/profile/ProfileHeader.tsx
 * @desc The profile header: ui's PlayerCard (avatar, name, flag, osu! link), scores read, usual stars and last played, with
 *       the index summary slot under them. Statuses without a player show only the slot.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { PlayerCard, type StatItem, StatList, Surface } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { IndexSlot } from "@/components/profile/slots/IndexSlot";
import type { SlotProps } from "@/components/profile/slots/types";
import { dateOnly, fixed } from "@/utils/format";

/**
 * @function latest
 * @param dates {readonly string[]} ISO times
 * @returns {string} the latest readable one, or "" when none is
 */
const latest = (dates: readonly string[]): string => {
  const times = dates.map((d) => Date.parse(d)).filter(Number.isFinite);
  return times.length > 0 ? new Date(Math.max(...times)).toISOString() : "";
};

/**
 * @function ProfileHeader
 * @param props {SlotProps} the profile result and whether it is the player's own page
 * @returns {JSX.Element} the header with the index slot
 */
export const ProfileHeader = ({ result, own }: SlotProps) => {
  const t = useTranslations("train.charts.header");
  if (result.status !== "ok" && result.status !== "no-scores")
    return <IndexSlot result={result} own={own} />;
  const { user } = result;
  const ok = result.status === "ok" ? result : null;
  const last = ok ? dateOnly(latest(ok.samples.map((s) => s.playedAt))) : "";
  const items: StatItem[] = [
    {
      key: "scores",
      label: t("scores"),
      value: ok ? (
        <span className="flex flex-col">
          <span>{ok.profile.used}</span>
          {ok.profile.excluded > 0 ? (
            <span className="font-normal text-c3 text-xs">
              {t("leftOut", { count: ok.profile.excluded })}
            </span>
          ) : null}
        </span>
      ) : (
        0
      ),
    },
    {
      key: "stars",
      label: t("stars"),
      value: ok?.index ? `${fixed(ok.index.stars)}*` : t("unknown"),
    },
    { key: "last", label: t("lastPlayed"), value: last || t("unknown") },
  ];
  return (
    <Surface as="section" padding="lg" aria-label={user.username} className="flex flex-col gap-5">
      <div className="grid items-center gap-4 md:grid-cols-[minmax(0,20rem)_1fr]">
        <PlayerCard
          username={user.username}
          userId={user.osuId}
          avatarUrl={user.avatarUrl ?? undefined}
          countryCode={user.countryCode ?? undefined}
          statusNote={t("stars")}
          statusText={ok?.index ? `${fixed(ok.index.stars)}*` : t("unknown")}
        />
        <StatList items={items.filter((item) => item.key !== "stars")} variant="tiles" />
      </div>
      <IndexSlot result={result} own={own} />
    </Surface>
  );
};
