/**
 * @file src/components/maps/MapsFilters.tsx
 * @desc The /maps filters: a plain GET form (works without JavaScript) with skill, status,
 *       stars, length and mods, plus a sub-skill once the catalog has shares. Submitting starts
 *       again from page 1.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { MAP_CATEGORIES, parentOf, SUB_SKILL_IDS } from "@haruhimemoe/analysis";
import { Button, ButtonLink, Select } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { CATALOG_MODS, LENGTH_BUCKETS, type LengthBucket } from "@/constants/catalog";
import { SEARCH_STATUSES } from "@/constants/osu";
import { SKILL_COPY } from "@/constants/profile";
import type { CatalogFilter } from "@/utils/catalog-query";

/** Star ranges offered in the form ("min-max"); any 0.5 step works in the URL. */
const STAR_RANGES = ["0-2", "2-3", "3-4", "4-5", "5-6", "6-7", "7-8", "8-15"] as const;

/** The current filter, and whether to offer the sub-skill filter. */
export type MapsFiltersProps = { filter: CatalogFilter; subs?: boolean };

/**
 * @function MapsFilters
 * @param props {MapsFiltersProps} the current filter, shown as the form's values
 * @returns {JSX.Element} the form
 */
export const MapsFilters = ({ filter, subs = false }: MapsFiltersProps) => {
  const t = useTranslations("train.maps");
  const ts = useTranslations("train.subskills");
  const stars = filter.stars ? `${filter.stars[0]}-${filter.stars[1]}` : "";
  const starOptions =
    STAR_RANGES.includes(stars as (typeof STAR_RANGES)[number]) || !stars
      ? STAR_RANGES
      : [stars, ...STAR_RANGES];
  return (
    <form
      method="get"
      action="/maps"
      aria-label={t("filters.legend")}
      className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      <Select
        id="maps-skill"
        name="skill"
        label={t("filters.skill")}
        defaultValue={filter.skill ?? ""}
      >
        <option value="">{t("filters.any")}</option>
        {MAP_CATEGORIES.map((skill) => (
          <option key={skill} value={skill}>
            {t(`skills.${skill}`)}
          </option>
        ))}
      </Select>
      <Select
        id="maps-status"
        name="status"
        label={t("filters.status")}
        defaultValue={filter.status ?? ""}
      >
        <option value="">{t("filters.any")}</option>
        {SEARCH_STATUSES.map((status) => (
          <option key={status} value={status}>
            {t(`statuses.${status}`)}
          </option>
        ))}
      </Select>
      <Select id="maps-stars" name="stars" label={t("filters.stars")} defaultValue={stars}>
        <option value="">{t("filters.any")}</option>
        {starOptions.map((range) => (
          <option key={range} value={range}>
            {range.replace("-", " to ")}
          </option>
        ))}
      </Select>
      <Select
        id="maps-length"
        name="length"
        label={t("filters.length")}
        defaultValue={filter.length ?? ""}
      >
        <option value="">{t("filters.any")}</option>
        {(Object.keys(LENGTH_BUCKETS) as LengthBucket[]).map((length) => (
          <option key={length} value={length}>
            {t(`lengths.${length}`)}
          </option>
        ))}
      </Select>
      <Select id="maps-mods" name="mods" label={t("filters.mods")} defaultValue={filter.mods}>
        {CATALOG_MODS.map((mods) => (
          <option key={mods} value={mods}>
            {mods}
          </option>
        ))}
      </Select>
      {subs ? (
        <Select id="maps-sub" name="sub" label={ts("filter")} defaultValue={filter.sub ?? ""}>
          <option value="">{ts("filterAny")}</option>
          {SUB_SKILL_IDS.map((id) => (
            <option key={id} value={id}>
              {`${SKILL_COPY[parentOf(id)].name}: ${ts(`names.${id}`)}`}
            </option>
          ))}
        </Select>
      ) : null}
      <div className="col-span-full flex flex-wrap gap-2">
        <Button type="submit" variant="primary">
          {t("filters.apply")}
        </Button>
        <ButtonLink href="/maps" variant="ghost">
          {t("filters.clear")}
        </ButtonLink>
      </div>
    </form>
  );
};
