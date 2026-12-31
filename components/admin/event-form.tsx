"use client";

import Link from "next/link";
import { Field } from "@/components/forms/field";
import { CopyText } from "@/components/ui/copy-text";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { saveEvent, setEvent } from "@/lib/actions/events";
import { useConfirm } from "./confirm";
import { kinds } from "./new-event";
import { Area, Choice, Notice } from "./parts";

export function EventForm({ id, event }: { id: string; event: Record<"title" | "kind" | "place" | "description" | "starts_at" | "ends_at", string> }) {
  const { busy, message, run } = useAdmin();
  return (
    <form className="flex flex-col gap-5 bg-soft p-5 sm:p-8" onSubmit={(e) => { e.preventDefault(); const form = readForm(e.currentTarget); run(() => saveEvent(id, form)); }}>
      <Field label="Nom" name="title" defaultValue={event.title} required minLength={3} maxLength={120} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Choice label="Type" name="kind" defaultValue={event.kind} options={kinds} />
        <Field label="Lieu" name="place" defaultValue={event.place} maxLength={200} />
        <Field label="Début, à l'heure d'Haïti" name="starts_at" type="datetime-local" defaultValue={event.starts_at} required />
        <Field label="Fin (facultatif)" name="ends_at" type="datetime-local" defaultValue={event.ends_at} />
      </div>
      <Area label="Présentation" name="description" defaultValue={event.description} maxLength={3000} rows={6} hint="Ce que l'on va faire, pour qui, et ce qu'il faut apporter." />
      <button disabled={busy} className="btn self-start">Enregistrer</button>
      <Notice message={message} />
    </form>
  );
}

type State = { id: string; published: boolean; open: boolean; cancelled: boolean; address: string; share: string; title: string };
export function EventState({ id, published, open, cancelled, address, share, title }: State) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  const cancel = async () => {
    if (await confirm({ title: "Annuler cet événement ?", text: <p>La vente s&apos;arrête et chaque ticket affiche « annulé ». Les personnes ne sont pas prévenues ni remboursées automatiquement : c&apos;est à vous de le faire.</p>, action: "Annuler l'événement" }) === "action") run(() => setEvent(id, "cancel"), "L'événement est annulé.");
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {cancelled ? <button type="button" disabled={busy} onClick={() => run(() => setEvent(id, "restore"), "L'événement est rétabli.")} className="btn">Rétablir l&apos;événement</button> : (
          <>
            {!published && <button type="button" disabled={busy} onClick={() => run(() => setEvent(id, "publish"), "L'événement est en ligne.")} className="btn">Publier</button>}
            {published && <button type="button" disabled={busy} onClick={() => run(() => setEvent(id, open ? "close" : "open"), open ? "La vente est fermée." : "La vente est ouverte.")} className="btn">{open ? "Fermer la vente" : "Ouvrir la vente"}</button>}
            {published && <button type="button" disabled={busy} onClick={() => run(() => setEvent(id, "hide"), "L'événement n'est plus sur le site.")} className="btn-line">Retirer du site</button>}
            <button type="button" disabled={busy} onClick={cancel} className="min-h-12 cursor-pointer px-3 font-medium hover:text-brand">Annuler l&apos;événement</button>
          </>
        )}
      </div>
      {published && (
        <p className="mt-4 flex flex-wrap items-center gap-x-6">
          <Link href={address} className="link inline-flex min-h-11 items-center">Voir la page</Link>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${title} : ${share}`)}`} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">Partager sur WhatsApp</a>
          <CopyText text={share} label="Copier le lien" done="Copié" />
        </p>
      )}
      <Notice message={message} />
      {dialog}
    </div>
  );
}
