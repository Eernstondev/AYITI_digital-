"use client";

import { useAdmin } from "@/hooks/use-admin";
import { revokeCertificate } from "@/lib/actions/admin";

export function Revoke({ number }: { number: string }) {
  const { busy, message, run } = useAdmin();
  return (
    <>
      <button type="button" disabled={busy} onClick={() => window.confirm(`Annuler le certificat ${number} ? C'est définitif.`) && run(() => revokeCertificate(number))} className="link min-h-11 cursor-pointer">Annuler</button>
      {message?.bad && <span role="alert" className="block">{message.text}</span>}
    </>
  );
}
