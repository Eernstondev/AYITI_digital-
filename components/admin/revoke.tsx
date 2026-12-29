"use client";

import { useAdmin } from "@/hooks/use-admin";
import { revokeCertificate } from "@/lib/actions/admin";
import { useConfirm } from "./confirm";

export function Revoke({ number }: { number: string }) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  return (
    <>
      <button type="button" disabled={busy} onClick={async () => { if (await confirm({ title: "Retirer ce certificat ?", text: <p>Le certificat {number} sera marqué « annulé » pour toujours.</p>, action: "Retirer" })) run(() => revokeCertificate(number)); }} className="link min-h-11 cursor-pointer">Retirer</button>
      {dialog}
      {message?.bad && <span role="alert" className="block">{message.text}</span>}
    </>
  );
}
