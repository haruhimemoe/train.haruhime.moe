/**
 * @file src/components/periods/SaveStatusLine.tsx
 * @desc The submit button and the live saved or failed notice under a period form.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { Button, Notice } from "@haruhimemoe/ui";
import type { SaveStatus } from "@/components/periods/useSave";

/** The state and the words to show. */
export type SaveStatusLineProps = {
  status: SaveStatus;
  error: string | null;
  labels: { save: string; saving: string; saved: string; failed: string };
};

/**
 * @function SaveStatusLine
 * @param props {SaveStatusLineProps} the save state and labels
 * @returns {JSX.Element} the button and the notice
 */
export const SaveStatusLine = ({ status, error, labels }: SaveStatusLineProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <Button type="submit" disabled={status === "saving"}>
      {status === "saving" ? labels.saving : labels.save}
    </Button>
    {status === "saved" ? <Notice live>{labels.saved}</Notice> : null}
    {status === "failed" ? (
      <Notice tone="error" live>
        {error ?? labels.failed}
      </Notice>
    ) : null}
  </div>
);
