/**
 * @file src/components/home/PlayerLookup.tsx
 * @desc The home page's player lookup: an osu! username, then /u/<username>.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { Button, TextInput } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

/** Labels from the page's messages. */
export type PlayerLookupProps = { label: string; submit: string };

/**
 * @function PlayerLookup
 * @param props {PlayerLookupProps} the labels
 * @returns {JSX.Element} the form
 */
export const PlayerLookup = ({ label, submit }: PlayerLookupProps) => {
  const router = useRouter();
  const [name, setName] = useState("");
  const go = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed) router.push(`/u/${encodeURIComponent(trimmed)}`);
  };
  return (
    <form onSubmit={go} className="grid items-end gap-3 sm:grid-cols-[minmax(0,24rem)_auto]">
      <TextInput
        id="lookup-username"
        label={label}
        required
        maxLength={32}
        autoComplete="off"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Button type="submit">{submit}</Button>
    </form>
  );
};
