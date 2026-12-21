/**
 * @file src/components/subskills/SubSkillGroup.tsx
 * @desc One skill's sub-skills as a disclosure: each sub-skill's rating, index, score count
 *       and one plain line, then the scores that drive it, linking to osu!.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { Skill, SkillDriver, SubSkill, SubSkillRead } from "@haruhimemoe/analysis";
import { Badge, Disclosure, Surface, Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { SKILL_COPY } from "@/constants/profile";
import { SUGGESTION_LABEL, SUGGESTION_SUB_SKILLS } from "@/constants/subskills";
import { fixed } from "@/utils/format";

/** Drivers shown per sub-skill. */
const SHOWN_DRIVERS = 3;

/** A skill, its sub-skills' reads, and each score's map name. */
export type SubSkillGroupProps = {
  skill: Skill;
  reads: readonly (readonly [SubSkill, SubSkillRead])[];
  names: ReadonlyMap<number, string>;
};

const Drivers = ({
  drivers,
  names,
  label,
}: {
  drivers: readonly SkillDriver[];
  names: ReadonlyMap<number, string>;
  label: string;
}) => (
  <ul aria-label={label} className="flex flex-col gap-0.5 text-xs">
    {drivers.slice(0, SHOWN_DRIVERS).map((d) => (
      <li key={d.scoreId} className="flex gap-2">
        <a
          className="min-w-0 truncate text-c1 hover:underline"
          href={`https://osu.ppy.sh/beatmaps/${d.beatmapId}`}
        >
          {names.get(d.scoreId) ?? `#${d.beatmapId}`}
        </a>
        <span className="shrink-0 text-c3">
          {d.mods.length > 0 ? d.mods.join("") : "NM"} {fixed(d.value)}
        </span>
      </li>
    ))}
  </ul>
);

/**
 * @function SubSkillGroup
 * @param props {SubSkillGroupProps} the skill and its sub-skill reads
 * @returns {JSX.Element} a Disclosure in a Surface, closed by default
 */
export const SubSkillGroup = ({ skill, reads, names }: SubSkillGroupProps) => {
  const t = useTranslations("train.subskills");
  const skillName = SKILL_COPY[skill].name;
  return (
    <Surface>
      <Disclosure
        summary={
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-semibold text-c1">{skillName}</span>
            <span className="font-normal text-c3 text-xs">
              {reads
                .map(
                  ([id, read]) =>
                    `${t(`names.${id}`)} ${read.index === null ? "-" : Math.round(read.index)}`,
                )
                .join(" / ")}
            </span>
          </span>
        }
      >
        <Table
          caption={t("summary", { skill: skillName, count: reads.length })}
          hideCaption
          scrollLabel={skillName}
        >
          <THead>
            <tr>
              <Th>{t("sub")}</Th>
              <Th numeric>{t("rating")}</Th>
              <Th numeric>{t("index")}</Th>
              <Th numeric>{t("scores")}</Th>
            </tr>
          </THead>
          <TBody>
            {reads.map(([id, read]) => {
              const name = t(`names.${id}`);
              const hint = SUGGESTION_SUB_SKILLS.has(id);
              return (
                <tr key={id} className={hint ? "text-c3" : undefined}>
                  <Th scope="row">
                    <span className="flex items-center gap-2">
                      <span className={hint ? "font-semibold text-c2" : undefined}>{name}</span>
                      {hint ? <Badge tone="neutral">{SUGGESTION_LABEL}</Badge> : null}
                    </span>
                    <span className="block font-normal text-c3 text-xs">{t(`lines.${id}`)}</span>
                    {read.drivers.length > 0 ? (
                      <Drivers
                        drivers={read.drivers}
                        names={names}
                        label={t("drivers", { sub: name })}
                      />
                    ) : null}
                  </Th>
                  <Td numeric>{read.samples > 0 ? fixed(read.rating) : "-"}</Td>
                  <Td numeric>
                    {read.index === null ? (
                      <span className="text-c3 text-xs">{t("noIndex")}</span>
                    ) : (
                      Math.round(read.index)
                    )}
                  </Td>
                  <Td numeric>{read.samples}</Td>
                </tr>
              );
            })}
          </TBody>
        </Table>
      </Disclosure>
    </Surface>
  );
};
