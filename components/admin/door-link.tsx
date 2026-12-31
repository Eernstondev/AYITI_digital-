"use client";

import { CopyText } from "@/components/ui/copy-text";
import { useAdmin } from "@/hooks/use-admin";
import { setEvent } from "@/lib/actions/events";
import { useConfirm } from "./confirm";
import { Notice } from "./parts";

/** Adresse secrète du scanner, à donner à l'équipe d'accueil. */
export function DoorLink({ id, url, title }: { id: string; url: string; title: string }) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  const renew = async () => {
    if (await confirm({ title: "Changer le lien ?", text: <p>L&apos;ancien lien ne marchera plus. Envoyez le nouveau à votre équipe.</p>, action: "Changer le lien" }) === "action") run(() => setEvent(id, "newKey"), "Le lien a changé.");
  };
  return (
    <div className="bg-soft p-5 sm:p-8">
      <p className="max-w-2xl font-serif text-xl leading-relaxed">Ouvrez le scanner sur votre téléphone, devant la porte. Vous pouvez aussi envoyer ce lien à la personne qui vous aide : elle n&apos;a pas besoin de compte. Ne le publiez pas.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a href={url} target="_blank" rel="noreferrer" className="btn">Ouvrir le scanner</a>
        <a href={`https://wa.me/?text=${encodeURIComponent(`Scanner pour « ${title} » (lien privé) : ${url}`)}`} target="_blank" rel="noreferrer" className="btn-line">Envoyer à mon équipe</a>
        <CopyText text={url} label="Copier le lien" done="Copié" />
        <button type="button" disabled={busy} onClick={renew} className="min-h-12 cursor-pointer px-3 font-medium hover:text-brand">Changer le lien</button>
      </div>
      <Notice message={message} />
      {dialog}
    </div>
  );
}
