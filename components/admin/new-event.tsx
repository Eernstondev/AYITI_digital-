"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { createEvent } from "@/lib/actions/events";
import { Choice, Notice } from "./parts";

export const kinds = [["meeting", "Rencontre"], ["training", "Formation en présentiel"]];

export function NewEvent({ base }: { base: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { busy, message, run } = useAdmin();
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn">Ajouter une rencontre</button>;
  return (
    <form className="flex w-full flex-col gap-4 bg-soft p-5 sm:p-8" onSubmit={async (e) => {
      e.preventDefault();
      const form = readForm(e.currentTarget);
      const result = await run(() => createEvent(form), "");
      if (result.ok) router.push(`${base}/${result.id}`);
    }}>
      <Field label="Nom" name="title" required minLength={3} maxLength={120} autoFocus />
      <div className="grid gap-4 sm:grid-cols-2"><Choice label="Type" name="kind" options={kinds} /><Field label="Date et heure, à l'heure d'Haïti" name="starts_at" type="datetime-local" required /></div>
      <div className="flex flex-wrap gap-3"><button disabled={busy} className="btn">Créer</button><button type="button" onClick={() => setOpen(false)} className="btn-line">Annuler</button></div>
      <Notice message={message} />
    </form>
  );
}
