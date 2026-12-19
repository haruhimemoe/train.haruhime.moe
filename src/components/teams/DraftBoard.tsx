/**
 * @file src/components/teams/DraftBoard.tsx
 * @desc The draft simulator: every open map with both teams' load and the edge, a side and action to play, and the steps so far. Each step goes into the URL (?steps=us-ban-NM1,...), so the server page re-runs the advice and the draft can be shared.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import type { DraftStep, MapEdge } from "@haruhimemoe/analysis";
import {
  Button,
  ButtonLink,
  SectionHeading,
  SegmentedControl,
  Table,
  TBody,
  Td,
  Text,
  THead,
  Th,
} from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { percent } from "@/utils/format";
import { formatSteps } from "@/utils/team-draft";

/** The board's state, all from the server page. */
export type DraftBoardProps = {
  edges: readonly MapEdge[];
  steps: readonly DraftStep[];
  base: string;
};

const signed = (value: number): string =>
  Number.isFinite(value) ? `${value > 0 ? "+" : ""}${(value * 100).toFixed(0)}` : "-";

/**
 * @function DraftBoard
 * @param props {DraftBoardProps} open maps with edges, steps taken, and the page URL without steps
 * @returns {JSX.Element} the board
 */
export const DraftBoard = ({ edges, steps, base }: DraftBoardProps) => {
  const t = useTranslations("train.teams.draft");
  const router = useRouter();
  const [side, setSide] = useState<DraftStep["side"]>("us");
  const [action, setAction] = useState<DraftStep["action"]>("ban");
  const href = (next: readonly DraftStep[]) =>
    next.length ? `${base}&steps=${encodeURIComponent(formatSteps(next))}` : base;
  const take = (key: string) =>
    router.push(href([...steps, { side, action, key }]), { scroll: false });
  const actionLabel = action === "ban" ? t("banAction") : t("pickAction");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <SegmentedControl
          label={t("side")}
          value={side}
          onChange={(v: string) => setSide(v === "them" ? "them" : "us")}
          options={[
            { value: "us", label: t("us") },
            { value: "them", label: t("them") },
          ]}
        />
        <SegmentedControl
          label={t("action")}
          value={action}
          onChange={(v: string) => setAction(v === "pick" ? "pick" : "ban")}
          options={[
            { value: "ban", label: t("banAction") },
            { value: "pick", label: t("pickAction") },
          ]}
        />
      </div>
      {edges.length === 0 ? (
        <Text tone="muted">{t("noneOpen")}</Text>
      ) : (
        <Table caption={t("board")} hideCaption scrollLabel={t("board")}>
          <THead>
            <tr>
              <Th>{t("slot")}</Th>
              <Th numeric>{t("ours")}</Th>
              <Th numeric>{t("theirs")}</Th>
              <Th numeric>{t("edge")}</Th>
              <Th>
                <span className="sr-only">{t("action")}</span>
              </Th>
            </tr>
          </THead>
          <TBody>
            {edges.map((e) => (
              <tr key={e.key}>
                <Th scope="row">{e.key}</Th>
                <Td numeric>{percent(e.ours)}</Td>
                <Td numeric>{percent(e.theirs)}</Td>
                <Td numeric className={e.edge > 0 ? "font-bold text-c1" : "text-c3"}>
                  {signed(e.edge)}
                </Td>
                <Td>
                  <Button size="sm" variant="secondary" onClick={() => take(e.key)}>
                    {t("take", { action: actionLabel, key: e.key })}
                  </Button>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      )}
      <Text size="sm" tone="muted">
        {t("edgeNote")}
      </Text>
      <section className="flex flex-col gap-2" aria-label={t("history")}>
        <SectionHeading level={3}>{t("history")}</SectionHeading>
        {steps.length === 0 ? (
          <Text tone="muted">{t("noSteps")}</Text>
        ) : (
          <ol className="list-decimal pl-6">
            {steps.map((s) => (
              <li key={s.key}>
                {`${s.side === "us" ? t("us") : t("them")}: ${t(s.action === "ban" ? "ban" : "pick", { key: s.key })}`}
              </li>
            ))}
          </ol>
        )}
        {steps.length > 0 ? (
          <div className="flex gap-3">
            <ButtonLink
              size="sm"
              variant="secondary"
              href={href(steps.slice(0, -1))}
              scroll={false}
            >
              {t("undo")}
            </ButtonLink>
            <ButtonLink size="sm" variant="ghost" href={base} scroll={false}>
              {t("reset")}
            </ButtonLink>
          </div>
        ) : null}
      </section>
    </div>
  );
};
