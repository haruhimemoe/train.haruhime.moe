/**
 * @file src/app/account/page.tsx
 * @desc train settings for the signed-in user: their osu! account (from the hub), where the haruhime account itself is managed, and "Delete my train data". Signed out: the hub's sign-in. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { osuAvatarSrc } from "@haruhimemoe/next-kit/auth-react";
import { userUrl } from "@haruhimemoe/osu/shapes";
import { ButtonLink, Card, PageHeader, TextLink } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { DeleteTrainDataForm } from "@/components/account/DeleteTrainDataForm";
import { HUB_ACCOUNT_URL } from "@/constants/site";
import { RestoreSignedIn } from "@/lib/account";
import { requireUser } from "@/lib/auth-session";

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "train settings", robots: { index: false } };

/**
 * @function AccountPage
 * @returns {Promise<JSX.Element>} the settings page
 */
export default async function AccountPage() {
  const t = await getTranslations("train.account");
  const user = await requireUser("/account");
  const avatar = osuAvatarSrc(user.avatarUrl);
  return (
    <div className="flex flex-col gap-6">
      <RestoreSignedIn />
      <PageHeader
        title={t("title")}
        actions={
          <ButtonLink href="/me" variant="secondary">
            {t("profile")}
          </ButtonLink>
        }
      />
      <Card title={t("osuAccount")}>
        <div className="flex items-center gap-3">
          {avatar ? (
            <Image src={avatar} alt="" width={48} height={48} className="rounded-full" />
          ) : null}
          <TextLink href={userUrl(user.osuId)} rel="noopener" variant="plain" className="text-lg">
            {user.username}
          </TextLink>
        </div>
        <p className="mt-3 text-c3 text-sm">
          {t.rich("hubNote", {
            link: (chunks) => <TextLink href={HUB_ACCOUNT_URL}>{chunks}</TextLink>,
          })}
        </p>
      </Card>
      <Card title={t("deleteTitle")}>
        <DeleteTrainDataForm username={user.username} deletes={t("deletes")} />
      </Card>
    </div>
  );
}
