/**
 * @file src/components/index/RadarPanel.tsx
 * @desc The radar with its switches: skills or sub-skills (when any sub-skill has an index) and
 *       chart or table. A legend names the players when there are two.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { Button, SegmentedControl } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { RadarChart } from "@/components/index/RadarChart";
import { RadarTable } from "@/components/index/RadarTable";
import type { RadarView } from "@/utils/radar-views";

/** The skills view and, when there is one, the sub-skills view. */
export type RadarPanelProps = { skills: RadarView; subSkills: RadarView | null };

type Mode = "skills" | "subSkills";

/**
 * @function RadarPanel
 * @param props {RadarPanelProps} the views
 * @returns {JSX.Element} the switches and the chart or its table
 */
export const RadarPanel = ({ skills, subSkills }: RadarPanelProps) => {
  const t = useTranslations("train.index");
  const [mode, setMode] = useState<Mode>("skills");
  const [table, setTable] = useState(false);
  const view = mode === "subSkills" && subSkills ? subSkills : skills;
  const names = view.series.map((s) => s.name);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {subSkills ? (
          <SegmentedControl<Mode>
            label={t("view")}
            hideLabel
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "skills", label: t("skills") },
              { value: "subSkills", label: t("subSkills") },
            ]}
          />
        ) : (
          <span />
        )}
        <Button variant="secondary" size="sm" aria-pressed={table} onClick={() => setTable(!table)}>
          {table ? t("showChart") : t("showTable")}
        </Button>
      </div>
      {table ? (
        <RadarTable
          caption={view.title}
          first={t("skill")}
          headers={view.headers}
          rows={view.rows}
        />
      ) : (
        <RadarChart
          labels={view.labels}
          gaps={view.gaps}
          series={view.series}
          title={view.title}
          starLevel={t("starLevel")}
          gap={t("notEnough")}
        />
      )}
      {names.length > 1 && !table ? (
        <ul
          aria-label={t("legend")}
          className="flex flex-wrap justify-center gap-4 text-c2 text-sm"
        >
          <li className="flex items-center gap-2">
            <svg aria-hidden="true" width="24" height="10" className="overflow-visible">
              <line x1="0" y1="5" x2="24" y2="5" className="stroke-h1" strokeWidth={2} />
              <circle cx="12" cy="5" r="4" className="fill-h1" />
            </svg>
            {names[0]}
          </li>
          <li className="flex items-center gap-2">
            <svg aria-hidden="true" width="24" height="10" className="overflow-visible">
              <line
                x1="0"
                y1="5"
                x2="24"
                y2="5"
                className="stroke-c1"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <rect x="8.5" y="1.5" width="7" height="7" className="fill-b1 stroke-c1" />
            </svg>
            {names[1]}
          </li>
        </ul>
      ) : null}
    </div>
  );
};
