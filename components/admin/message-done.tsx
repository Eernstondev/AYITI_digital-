"use client";

import { useAdmin } from "@/hooks/use-admin";
import { handleMessage } from "@/lib/actions/admin";
import { handleRequest } from "@/lib/actions/events";

export function MessageDone({ id, done, request = false }: { id: string; done: boolean; request?: boolean }) {
  const { busy, message, run } = useAdmin();
  return (
    <>
      <button type="button" disabled={busy} onClick={() => run(() => (request ? handleRequest : handleMessage)(id, !done), "")} className="min-h-12 cursor-pointer px-3 font-medium underline underline-offset-4 hover:no-underline">{done ? "Remettre à traiter" : "Marquer comme traité"}</button>
      {message?.bad && <span role="alert">{message.text}</span>}
    </>
  );
}
