/**
 * @file src/utils/radar-views.ts
 * @desc Turns index axes of one or two players into what the radar panel draws: axis labels,
 *       series with point titles, the aria summary and the table rows.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { confidenceLabel } from "@/utils/format";
import type { RadarSeries } from "@/utils/radar";
import { type IndexAxis, indexSummary } from "@/utils/skill-index";

/** One table row: its label and one cell per value column. */
export type RadarTableRow = { key: string; label: string; cells: string[] };

/** A translator for the train.index namespace. */
export type IndexT = (key: string, values?: Record<string, string | number>) => string;

/** One radar view: axis labels, gaps, players, its accessible name and its table. */
export type RadarView = {
  labels: string[];
  gaps: boolean[];
  series: RadarSeries[];
  title: string;
  headers: string[];
  rows: RadarTableRow[];
};

/**
 * @function axisLabel
 * @param axis {IndexAxis} the axis
 * @param skillName {(skill: string) => string} a skill's display name
 * @param t {IndexT} the translator
 * @returns {string} "Aim" for a skill, "Streams" for a sub-skill
 */
export const axisLabel = (
  axis: IndexAxis,
  skillName: (skill: string) => string,
  t: IndexT,
): string => (axis.key.includes(".") ? t(`sub.${axis.key}`) : skillName(axis.key));

const sureText = (axis: IndexAxis, t: IndexT): string => {
  if (axis.index === null) return "-";
  if (axis.confidence !== null) return t(`confidence.${confidenceLabel(axis.confidence)}`);
  return axis.samples === null ? "-" : t("scores", { count: axis.samples });
};

/**
 * @function radarView
 * @param players {readonly { name: string; axes: IndexAxis[] }[]} one or two players, same axes
 * @param skillName {(skill: string) => string} a skill's display name
 * @param t {IndexT} the translator
 * @returns {RadarView} the view; one player gets index and confidence columns, two get an index
 *          column each
 */
export const radarView = (
  players: readonly { name: string; axes: IndexAxis[] }[],
  skillName: (skill: string) => string,
  t: IndexT,
): RadarView => {
  const first = players[0]?.axes ?? [];
  const labels = first.map((a) => axisLabel(a, skillName, t));
  const gap = t("notEnough");
  const series = players.map((p) => ({
    name: p.name,
    values: p.axes.map((a) => a.index),
    titles: p.axes.map((a, i) =>
      t("point", { name: p.name, label: labels[i] ?? "", value: a.index ?? gap }),
    ),
  }));
  const summary = players
    .map((p) => {
      const text = indexSummary(
        p.axes.map((a, i) => ({ label: labels[i] ?? "", index: a.index })),
        gap,
      );
      return players.length > 1 ? `${p.name}: ${text}` : text;
    })
    .join("; ");
  const solo = players.length === 1;
  return {
    labels,
    gaps: first.map((a, i) => players.every((p) => (p.axes[i] ?? a).index === null)),
    series,
    title: t("chart", { summary }),
    headers: solo ? [t("index"), t("sure")] : players.map((p) => p.name),
    rows: first.map((a, i) => ({
      key: a.key,
      label: labels[i] ?? a.key,
      cells: solo
        ? [a.index === null ? gap : String(a.index), sureText(a, t)]
        : players.map((p) => {
            const v = p.axes[i]?.index;
            return v === null || v === undefined ? gap : String(v);
          }),
    })),
  };
};
