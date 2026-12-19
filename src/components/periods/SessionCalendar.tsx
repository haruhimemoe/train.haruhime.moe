/**
 * @file src/components/periods/SessionCalendar.tsx
 * @desc A period's sessions as month grids (weeks from Monday), each day shaded by minutes
 *       played and reachable by keyboard with its minutes in the label, a 5-step legend, and a
 *       table of the days played as a fallback.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Disclosure, Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import type { CalendarDay, CalendarMonth, DayTotal } from "@/utils/period-calendar";

/** The month grids and the per-day totals behind them. */
export type SessionCalendarProps = {
  months: readonly CalendarMonth[];
  totals: Map<string, DayTotal>;
};

/** Cell colour by level, 0 (nothing) to 4 (busiest). */
const SHADES = ["bg-b3", "bg-h2/40", "bg-h2/70", "bg-h1/80", "bg-h1"] as const;

const CELL = "flex h-8 w-8 items-center justify-center rounded-sm text-[0.65rem]";

/**
 * @function DayCell
 * @param props {{ cell: CalendarDay; label: string }} one day and its spoken label
 * @returns {JSX.Element} a link to the day's sessions when it has any, else a plain square
 */
const DayCell = ({ cell, label }: { cell: CalendarDay; label: string }) =>
  cell.sessions ? (
    <a
      href={`#day-${cell.day}`}
      aria-label={label}
      title={label}
      className={`${CELL} font-semibold text-c1 outline-h1 focus-visible:outline-2 ${SHADES[cell.level]}`}
    >
      {Number(cell.day.slice(8))}
    </a>
  ) : (
    <span title={label} className={`${CELL} text-c3 ${SHADES[0]}`}>
      <span aria-hidden="true">{Number(cell.day.slice(8))}</span>
      <span className="sr-only">{label}</span>
    </span>
  );

const monthName = (month: string): string =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );

/**
 * @function SessionCalendar
 * @param props {SessionCalendarProps} the grids and totals
 * @returns {Promise<JSX.Element>} the calendar, legend and table fallback
 */
export const SessionCalendar = async ({ months, totals }: SessionCalendarProps) => {
  const t = await getTranslations("train.periods.calendar");
  const label = (cell: CalendarDay) =>
    cell.minutes
      ? t("cell", { day: cell.day, minutes: cell.minutes, sessions: cell.sessions })
      : t("empty", { day: cell.day });
  const played = [...totals].sort(([a], [b]) => a.localeCompare(b));
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-6">
        {months.map(({ month, weeks }) => (
          <figure key={month} className="flex flex-col gap-2">
            <figcaption className="font-semibold text-c1 text-sm">{monthName(month)}</figcaption>
            <table className="border-separate border-spacing-1" aria-label={monthName(month)}>
              <thead>
                <tr>
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                    <th key={d} scope="col" className="w-8 font-normal text-c3 text-xs">
                      {t(`weekdays.${d}` as "weekdays.0")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, w) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: weeks are fixed within a month
                  <tr key={`${month}-${w}`}>
                    {week.map((cell, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: a week has 7 fixed cells
                      <td key={i} className="p-0">
                        {cell ? <DayCell cell={cell} label={label(cell)} /> : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        ))}
      </div>
      <div className="flex items-center gap-1 text-c3 text-xs" aria-hidden="true">
        <span className="mr-1">{t("legend")}</span>
        {SHADES.map((shade) => (
          <span key={shade} className={`h-3 w-3 rounded-sm ${shade}`} />
        ))}
        <span className="ml-1">{t("legendMore")}</span>
      </div>
      {played.length ? (
        <Disclosure summary={t("table")}>
          <Table caption={t("title")} hideCaption scrollLabel={t("title")}>
            <THead>
              <tr>
                <Th>{t("day")}</Th>
                <Th numeric>{t("minutes")}</Th>
                <Th numeric>{t("sessions")}</Th>
              </tr>
            </THead>
            <TBody>
              {played.map(([day, total]) => (
                <tr key={day}>
                  <Th scope="row">{day}</Th>
                  <Td numeric>{total.minutes}</Td>
                  <Td numeric>{total.sessions}</Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Disclosure>
      ) : null}
    </div>
  );
};
