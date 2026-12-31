"use client";

import { useState } from "react";
import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { sellTicket } from "@/lib/actions/events";
import { formatPrice } from "@/lib/format";
import { Choice, Notice } from "./parts";
import type { Type } from "./ticket-types";

/** Ticket payé en espèces, créé par l'équipe. */
export function SellTicket({ types }: { types: Type[] }) {
  const [open, setOpen] = useState(false);
  const { busy, message, run } = useAdmin();
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn mb-6">Vendre un ticket en espèces</button>;
  return (
    <form className="mb-6 flex flex-col gap-4 bg-soft p-5 sm:p-8" onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; if ((await run(() => sellTicket(readForm(form)), "Le ticket est créé. Il est en haut de la liste : envoyez-le sur WhatsApp.")).ok) form.reset(); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Tarif" name="type" options={types.map((t) => [t.id, `${t.name}, ${t.price_htg === 0 ? "gratuit" : formatPrice(t.price_htg)}`])} />
        <Choice label="Personnes" name="people" options={["1", "2", "3", "4", "5"].map((n) => [n, n])} />
        <Field label="Prénom" name="first_name" required maxLength={60} />
        <Field label="Nom" name="last_name" required maxLength={60} />
        <Field label="Numéro WhatsApp" name="phone" type="tel" placeholder="+509" pattern="[+0-9 \(\)\-]{8,20}" required />
        <Field label="E-mail (facultatif)" name="email" type="email" />
      </div>
      <div className="flex flex-wrap gap-3"><button disabled={busy} className="btn">J&apos;ai reçu l&apos;argent, créer le ticket</button><button type="button" onClick={() => setOpen(false)} className="btn-line">Fermer</button></div>
      <Notice message={message} />
    </form>
  );
}
