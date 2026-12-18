/**
 * @file src/components/maps/MapsFilters.tsx
 * @desc The /maps filters: a plain GET form (works without JavaScript) with skill, status,
 *       stars, length and mods. Submitting starts again from page 1.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { MAP_CATEGORIES } from "@haruhimemoe/analysis";
import { Button, ButtonLink, Select } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { CATALOG_MODS, LENGTH_BUCKETS, type LengthBucket } from "@/constants/catalog";
import { SEARCH_STATUSES } from "@/constants/osu";
import type { CatalogFilter } from "@/utils/catalog-query";

/** Star ranges offered in the form ("min-max"); any 0.5 step works in the URL. */
const STAR_RANGES = ["0-2", "2-3", "3-4", "4-5", "5-6", "6-7", "7-8", "8-15"] as const;

/** The current filter. */
export type MapsFiltersProps = { filter: CatalogFilter };

/**
 * @function MapsFilters
 * @param props {MapsFiltersProps} the current filter, shown as the form's values
 * @returns {JSX.Element} the form
 */
export const MapsFilters = ({ filter }: MapsFiltersProps) => {
  const t = useTranslations("train.maps");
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
      <div className="flex gap-2">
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
