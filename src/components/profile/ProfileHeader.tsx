/**
 * @file src/components/profile/ProfileHeader.tsx
 * @desc The profile header: avatar and name, scores read, usual stars and last played, with
 *       the index summary slot under them. Statuses without a player show only the slot.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { userUrl } from "@haruhimemoe/osu/shapes";
import { type StatItem, StatList, Surface, TextLink } from "@haruhimemoe/ui";
import Image from "next/image";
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
      <div className="flex flex-wrap items-center gap-4">
        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt=""
            width={64}
            height={64}
            className="size-16 rounded-full"
          />
        ) : null}
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="truncate font-semibold text-2xl text-c1">{user.username}</h2>
          <TextLink href={userUrl(user.osuId)} rel="noopener" className="text-sm">
            {t("osu")}
          </TextLink>
        </div>
      </div>
      <StatList items={items} variant="tiles" />
      <IndexSlot result={result} own={own} />
    </Surface>
  );
};
