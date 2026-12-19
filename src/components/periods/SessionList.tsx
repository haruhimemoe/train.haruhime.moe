/**
 * @file src/components/periods/SessionList.tsx
 * @desc A period's logged sessions, newest first: day, minutes, focus, maps (linked to osu!),
 *       how it felt and notes, each with an edit form and a delete behind a disclosure.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Disclosure, EmptyState, Surface, Text, TextLink } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { DeleteButton } from "@/components/periods/DeleteButton";
import { SessionForm } from "@/components/periods/SessionForm";
import type { Session } from "@/services/period-sessions";
import type { Period } from "@/services/periods";
import { goalMessageKey } from "@/utils/period-goals";

/** The period and its sessions. */
export type SessionListProps = { period: Period; sessions: readonly Session[] };

/**
 * @function SessionList
 * @param props {SessionListProps} the period and sessions
 * @returns {Promise<JSX.Element>} the list, or an empty note
 */
export const SessionList = async ({ period, sessions }: SessionListProps) => {
  const t = await getTranslations("train.periods");
  if (sessions.length === 0) return <EmptyState size="sm">{t("session.empty")}</EmptyState>;
  return (
    <ul className="flex flex-col gap-2">
      {sessions.map((s, i) => (
        <Surface
          as="li"
          padding="md"
          key={s.id}
          id={sessions[i - 1]?.date === s.date ? undefined : `day-${s.date}`}
          className="flex scroll-mt-20 flex-col gap-2"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-semibold text-c1">{s.date}</span>
            <span className="text-c2 text-sm">
              {`${s.minutes} min, ${t(goalMessageKey(s.focus) as "other")}`}
            </span>
            {s.feel ? (
              <span className="text-c3 text-sm">
                {`${t("session.feel")}: ${t(`session.feelLevels.${s.feel}` as "session.feelLevels.1")}`}
              </span>
            ) : null}
          </div>
          {s.maps.length ? (
            <p className="flex flex-wrap gap-x-2 text-sm">
              <span className="text-c3">{t("session.mapCount", { count: s.maps.length })}:</span>
              {s.maps.map((id) => (
                <TextLink key={id} href={`https://osu.ppy.sh/b/${id}`}>
                  {id}
                </TextLink>
              ))}
            </p>
          ) : null}
          {s.notes ? (
            <Text size="sm" className="whitespace-pre-line">
              {s.notes}
            </Text>
          ) : null}
          <Disclosure summary={t("session.edit")}>
            <div className="flex flex-col gap-4 pt-2">
              <SessionForm
                period={{
                  id: period.id,
                  start: period.start,
                  end: period.end,
                  goals: period.goals,
                }}
                initial={s}
                defaultDate={s.date}
              />
              <DeleteButton
                url={`/api/periods/${period.id}/sessions/${s.id}`}
                kind="session"
                question={`${s.date}, ${s.minutes} min`}
              />
            </div>
          </Disclosure>
        </Surface>
      ))}
    </ul>
  );
};
