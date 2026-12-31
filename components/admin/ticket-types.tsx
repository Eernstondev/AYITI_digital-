"use client";

import { useState } from "react";
import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { removeType, saveType } from "@/lib/actions/events";
import { Notice } from "./parts";

export type Type = { id: string; name: string; price_htg: number; places: number };

function TypeForm({ event, type, onDone }: { event: string; type?: Type; onDone?: () => void }) {
  const { busy, message, run } = useAdmin();
  return (
    <form className="bg-soft p-5" onSubmit={async (e) => { e.preventDefault(); const form = readForm(e.currentTarget); if ((await run(() => saveType(event, type?.id ?? null, form))).ok) onDone?.(); }}>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_9rem_8rem_auto]">
        <Field label="Nom du tarif" name="name" defaultValue={type?.name ?? ""} placeholder="Standard, VIP, Étudiant" required maxLength={40} />
        <Field label="Prix en HTG" name="price" type="number" inputMode="numeric" min={0} max={1000000} defaultValue={type?.price_htg} required />
        <Field label="Places" name="places" type="number" inputMode="numeric" min={1} max={100000} defaultValue={type?.places} required />
        <div className="flex gap-2">
          <button disabled={busy} className="btn px-5">{type ? "Enregistrer" : "Ajouter"}</button>
          {type && <button type="button" disabled={busy} onClick={() => run(() => removeType(type.id))} className="min-h-12 cursor-pointer px-3 font-medium hover:text-brand">Retirer</button>}
          {!type && onDone && <button type="button" onClick={onDone} className="min-h-12 cursor-pointer px-3 font-medium hover:text-brand">Fermer</button>}
        </div>
      </div>
      {message && <div className="mt-3"><Notice message={message} /></div>}
    </form>
  );
}

export function TicketTypes({ event, types }: { event: string; types: Type[] }) {
  const [adding, setAdding] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      {types.map((type) => <TypeForm key={type.id} event={event} type={type} />)}
      {types.length === 0 ? <TypeForm event={event} /> : adding ? <TypeForm event={event} onDone={() => setAdding(false)} /> : <button type="button" onClick={() => setAdding(true)} className="btn-line mt-2 self-start">Ajouter un tarif</button>}
    </div>
  );
}
