/**
 * @file src/components/training/ProfileProblem.tsx
 * @desc Why a training page has no fit: osu! busy, no such player, or no scores to read yet.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Notice } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";

/** The profile status that isn't "ok". */
export type ProfileProblemProps = { status: "busy" | "no-user" | "no-scores" };

const KEYS = { busy: "busy", "no-user": "noUser", "no-scores": "noScores" } as const;

/**
 * @function ProfileProblem
 * @param props {ProfileProblemProps} the status
 * @returns {JSX.Element} a plain notice
 */
export const ProfileProblem = ({ status }: ProfileProblemProps) => {
  const t = useTranslations("train.training");
  return <Notice tone={status === "busy" ? "warning" : "info"}>{t(KEYS[status])}</Notice>;
};
