/**
 * @file src/components/sources/ReadProgress.tsx
 * @desc Live progress of a player's background score read: polls GET /api/read/[osuId] every
 *       few seconds while it runs, shows maps rated of the total, scores found and an ETA, and
 *       refreshes the page once when the read is done.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { Card, Progress } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { READ_POLL_MS } from "@/constants/sources";
import type { ReadStatus } from "@/services/read-status";
import { etaMinutes } from "@/utils/read-eta";

/** The copy, with {rated}, {total}, {scores} and {minutes} filled in here. */
export type ReadProgressCopy = {
  title: string;
  label: string;
  progress: string;
  progressFinding: string;
  starting: string;
  found: string;
  eta: string;
  soon: string;
  reassure: string;
  done: string;
};

/** The player, the status the page rendered with, and the copy. */
export type ReadProgressProps = { osuId: number; initial: ReadStatus; copy: ReadProgressCopy };

const fill = (text: string, values: Record<string, number>): string =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));

const isStatus = (value: unknown): value is ReadStatus =>
  typeof value === "object" &&
  value !== null &&
  "state" in value &&
  "mapsRated" in value &&
  "mapsTotal" in value;

/**
 * @function ReadProgress
 * @param props {ReadProgressProps} the player, the first status and the copy
 * @returns {JSX.Element} a card with the bar and status lines
 */
export const ReadProgress = ({ osuId, initial, copy }: ReadProgressProps) => {
  const router = useRouter();
  const [status, setStatus] = useState(initial);
  const refreshed = useRef(false);
  useEffect(() => {
    if (status.state !== "running") return;
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/read/${osuId}`, { cache: "no-store" });
        const next: unknown = response.ok ? await response.json() : null;
        setStatus(isStatus(next) ? next : { ...status });
      } catch {
        setStatus({ ...status });
      }
    }, READ_POLL_MS);
    return () => clearTimeout(timer);
  }, [osuId, status]);
  useEffect(() => {
    if (status.state !== "done" || refreshed.current) return;
    refreshed.current = true;
    router.refresh();
  }, [status.state, router]);
  const values = { rated: status.mapsRated, total: status.mapsTotal, scores: status.scores };
  const running = status.state === "running";
  // While the sources still find maps the total keeps growing, so it isn't shown as a total.
  const finding = running && status.finding === true;
  const line = !running
    ? copy.done
    : status.mapsTotal === 0
      ? copy.starting
      : finding
        ? fill(copy.progressFinding, values)
        : fill(copy.progress, values);
  const eta =
    status.etaSeconds === null
      ? copy.soon
      : fill(copy.eta, { minutes: etaMinutes(status.etaSeconds) });
  return (
    <Card>
      <div className="flex flex-col gap-2">
        <h2 className="font-semibold text-lg">{copy.title}</h2>
        <Progress
          label={copy.label}
          hideLabel
          value={status.mapsTotal > 0 && !finding ? status.mapsRated : undefined}
          max={Math.max(1, status.mapsTotal)}
          status={line}
        />
        <p className="text-c3 text-sm">
          {fill(copy.found, values)}
          {running ? ` · ${eta}` : ""}
        </p>
        {running ? <p className="text-sm">{copy.reassure}</p> : null}
      </div>
    </Card>
  );
};
