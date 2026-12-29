"use client";

import { useState } from "react";
import type { Result } from "@/lib/actions/admin";

/** Lance une action de l'admin et garde son message. */
export function useAdmin() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad: boolean }>();
  async function run(action: () => Promise<Result>, done = "C'est enregistré.") {
    setBusy(true);
    setMessage(undefined);
    const result = await action().catch((): Result => ({ ok: false, error: "La connexion a échoué. Réessayez." }));
    setBusy(false);
    setMessage({ text: result.ok ? done : result.error, bad: !result.ok });
    return result;
  }
  return { busy, message, run };
}

export const readForm = (form: HTMLFormElement) => Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value)]));
