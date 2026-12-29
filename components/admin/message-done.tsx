"use client";

import { useAdmin } from "@/hooks/use-admin";
import { handleMessage } from "@/lib/actions/admin";

export function MessageDone({ id, done }: { id: string; done: boolean }) {
  const { busy, message, run } = useAdmin();
  return (
    <>
      <button type="button" disabled={busy} onClick={() => run(() => handleMessage(id, !done), "")} className="min-h-12 cursor-pointer px-3 font-medium underline underline-offset-4 hover:no-underline">{done ? "Remettre à traiter" : "Marquer comme traité"}</button>
      {message?.bad && <span role="alert">{message.text}</span>}
    </>
  );
}
