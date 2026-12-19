/**
 * @file src/components/periods/useSave.ts
 * @desc A client hook for the period forms: sends a JSON body, tracks idle, saving, saved or
 *       failed, and keeps the server's error message when it gives one.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { useState } from "react";

/** Where a save is. */
export type SaveStatus = "idle" | "saving" | "saved" | "failed";

const readError = async (response: Response): Promise<string | null> => {
  try {
    const body = (await response.json()) as { error?: { message?: unknown } };
    return typeof body.error?.message === "string" ? body.error.message : null;
  } catch {
    return null;
  }
};

/**
 * @function useSave
 * @returns {{ status: SaveStatus; error: string | null; send: (url: string, method: string, body: unknown) => Promise<Response | null>; fail: (message: string) => void }}
 *          the state, a sender that resolves to the ok response (null on failure), and a way to
 *          show a local error
 */
export const useSave = () => {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const fail = (message: string) => {
    setError(message);
    setStatus("failed");
  };
  const send = async (url: string, method: string, body: unknown): Promise<Response | null> => {
    setStatus("saving");
    setError(null);
    try {
      const response = await fetch(url, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        setError(await readError(response));
        setStatus("failed");
        return null;
      }
      setStatus("saved");
      return response;
    } catch {
      setStatus("failed");
      return null;
    }
  };
  return { status, error, send, fail };
};
