/**
 * @file src/components/scout/ScoutView.tsx
 * @desc A scout between two loaded profiles: a summary line, the play style verdict (skill and
 *       sub-skill shapes with each player's own level taken out), the skill index overlay, the skill edges and the mod bucket edges from compareProfiles. Either player without a profile shows why instead.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import {
  BUCKETS,
  compareProfiles,
  profileIndexAt,
  type Similarity,
  skillSimilarity,
  subSkillSimilarity,
  usualStars,
} from "@haruhimemoe/analysis";
import { Card, CardGrid, EmptyState, ModBadge, PlayerCard, Text } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { type EdgeRow, EdgeTable } from "@/components/scout/EdgeTable";
import { ScoutRadar } from "@/components/scout/ScoutRadar";
import { BUCKET_COPY, SKILL_COPY } from "@/constants/profile";
import type { ProfileWithSamples } from "@/services/profile";
import { fixed } from "@/utils/format";

/** Both players' profiles and the names typed for them. */
export type ScoutViewProps = {
  a: { name: string; result: ProfileWithSamples };
  b: { name: string; result: ProfileWithSamples };
};

/** A skill's display name, or its key when the copy has none. */
const skillLabel = (skill: string): string =>
  SKILL_COPY[skill as keyof typeof SKILL_COPY]?.name ?? skill;

/**
 * @function ScoutView
 * @param props {ScoutViewProps} the two profiles
 * @returns {Promise<JSX.Element>} the comparison, or why it can't be made
 */
export const ScoutView = async ({ a, b }: ScoutViewProps) => {
  const t = await getTranslations("train.scout");
  const th = await getTranslations("train.charts.header");
  if (a.result.status === "busy" || b.result.status === "busy") {
    return <EmptyState title={t("busyTitle")}>{t("busy")}</EmptyState>;
  }
  for (const side of [a, b]) {
    if (side.result.status === "no-user") {
      return <EmptyState title={t("cannotCompare")}>{t("noUser", { name: side.name })}</EmptyState>;
    }
    if (side.result.status === "no-scores") {
      const name = side.result.user.username;
      return <EmptyState title={t("cannotCompare")}>{t("noScores", { name })}</EmptyState>;
    }
  }
  if (a.result.status !== "ok" || b.result.status !== "ok") return null;
  const nameA = a.result.user.username;
  const nameB = b.result.user.username;
  const comparison = compareProfiles(a.result.profile, b.result.profile);
  const skillRows: EdgeRow[] = Object.keys(comparison.skills).map((skill) => ({
    key: skill,
    label: skillLabel(skill),
    edge: comparison.skills[skill as keyof typeof comparison.skills],
  }));
  const bucketRows = BUCKETS.flatMap((bucket): EdgeRow[] => {
    const edge = comparison.buckets[bucket];
    if (!edge) return [];
    const label = (
      <span key={bucket} className="inline-flex items-center gap-2">
        <ModBadge mod={bucket} />
        <span className="hidden font-normal sm:inline">{BUCKET_COPY[bucket]}</span>
      </span>
    );
    return [{ key: bucket, label, edge }];
  });
  const all = [...skillRows, ...bucketRows];
  // Style: both indexed at a's usual stars, then each centred on its own mean (level drops out).
  const stars = usualStars(a.result.profile);
  const style: Similarity | null =
    stars === null
      ? null
      : skillSimilarity(
          profileIndexAt(a.result.profile, stars),
          profileIndexAt(b.result.profile, stars),
        );
  const subStyle: Similarity | null =
    a.result.subSkills && b.result.subSkills
      ? subSkillSimilarity(a.result.subSkills, b.result.subSkills)
      : null;
  const styleLine =
    !style || style.distance === null
      ? t("shape.unknown")
      : [
          t(style.similar ? "shape.similar" : "shape.different", { a: nameA, b: nameB }),
          subStyle && subStyle.distance !== null
            ? t(subStyle.similar ? "shape.subSimilar" : "shape.subDifferent")
            : "",
        ]
          .filter(Boolean)
          .join(" ");
  const count = (side: "a" | "b" | "even") => all.filter((r) => r.edge.favours === side).length;
  const labels = { gap: t("gap"), favours: t("favours"), even: t("even") };
  return (
    <div className="flex flex-col gap-6">
      <CardGrid gap="sm" aria-label={t("vsTitle", { a: nameA, b: nameB })}>
        {[a.result, b.result].map((result) => {
          const usual = usualStars(result.profile);
          return (
            <PlayerCard
              key={result.user.osuId}
              username={result.user.username}
              userId={result.user.osuId}
              avatarUrl={result.user.avatarUrl ?? undefined}
              countryCode={result.user.countryCode ?? undefined}
              statusNote={th("stars")}
              statusText={usual === null ? th("unknown") : `${fixed(usual)}*`}
            />
          );
        })}
      </CardGrid>
      <Text size="base" bold>
        {t("summary", {
          a: nameA,
          b: nameB,
          aCount: count("a"),
          bCount: count("b"),
          even: count("even"),
        })}
      </Text>
      <Card title={t("shape.title")}>
        <div className="flex flex-col gap-2">
          <Text>{styleLine}</Text>
          <Text size="sm" tone="muted">
            {t("shape.note")}
          </Text>
        </div>
      </Card>
      <ScoutRadar
        a={{ name: nameA, profile: a.result.profile }}
        b={{ name: nameB, profile: b.result.profile }}
      />
      <Card title={t("skills")}>
        <div className="flex flex-col gap-2">
          <EdgeTable
            caption={t("skills")}
            first={t("skill")}
            a={nameA}
            b={nameB}
            rows={skillRows}
            labels={labels}
          />
          <Text size="sm" tone="muted">
            {t("skillsNote")}
          </Text>
        </div>
      </Card>
      <Card title={t("buckets")}>
        {bucketRows.length === 0 ? (
          <Text tone="muted">{t("noBuckets")}</Text>
        ) : (
          <div className="flex flex-col gap-2">
            <EdgeTable
              caption={t("buckets")}
              first={t("mods")}
              a={nameA}
              b={nameB}
              rows={bucketRows}
              labels={labels}
            />
            <Text size="sm" tone="muted">
              {t("bucketsNote")}
            </Text>
          </div>
        )}
      </Card>
    </div>
  );
};
