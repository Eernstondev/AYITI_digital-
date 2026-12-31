"use client";

import { useState } from "react";
import { useAdmin } from "@/hooks/use-admin";
import { changeTicket, markSent } from "@/lib/actions/events";
import { formatPrice } from "@/lib/format";
import { type Row, ticketMethods } from "@/lib/ticket-methods";
import { whatsapp } from "@/lib/whatsapp";
import { useConfirm } from "./confirm";
import { Notice } from "./parts";

const SHOWN = 50;

export function TicketRows({ tickets, title, when, site, lang }: { tickets: Row[]; title: string; when: string; site: string; lang: string }) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  if (tickets.length === 0) return <p className="font-serif text-xl text-body">Aucun ticket pour le moment.</p>;
  const words = query.trim().toLowerCase();
  const found = tickets.filter((t) => !words || `${t.first_name} ${t.last_name} ${t.phone} ${t.email} ${t.code}`.toLowerCase().includes(words));
  const list = all ? found : found.slice(0, SHOWN);

  const change = async (t: Row, action: "cancel" | "reset") => {
    const ask = action === "cancel"
      ? { title: "Annuler ce ticket ?", text: <p>Le QR de {t.first_name} {t.last_name} ne marchera plus et {t.people > 1 ? "ses places seront libres" : "sa place sera libre"}. L&apos;argent n&apos;est pas remboursé automatiquement.</p>, action: "Annuler le ticket" }
      : { title: "Remettre l'entrée à zéro ?", text: <p>Le ticket de {t.first_name} {t.last_name} pourra être scanné à nouveau.</p>, action: "Remettre à zéro" };
    if (await confirm(ask) === "action") run(() => changeTicket(t.id, action));
  };

  return (
    <div>
      <label className="flex flex-col gap-1.5 font-medium">Chercher un ticket<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nom, téléphone ou code" className="field font-normal" /></label>
      <Notice message={message} />
      <ul className="flex flex-col gap-2">
        {list.map((t) => {
          const url = `${site}/ticket/${t.code}`;
          const dead = t.status === "cancelled";
          return (
            <li key={t.id} className={`bg-soft p-5 ${dead ? "text-body" : ""}`}>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
                <p className="min-w-0"><strong className="text-xl tracking-[-0.02em]">{t.first_name} {t.last_name}</strong><span className="block">{t.phone}</span></p>
                <p className="sm:text-right"><strong>{t.type.name}, {t.people} {t.people > 1 ? "personnes" : "personne"}</strong><span className="block">{t.amount_htg > 0 && `${formatPrice(t.amount_htg)}, `}{ticketMethods[t.method]}{t.is_test && ", essai"}</span></p>
              </div>
              <p className="mt-2 font-medium">{dead ? "Annulé" : t.entered === 0 ? "Pas encore entré" : t.people === 1 ? "Entré" : `${t.entered} sur ${t.people} entrés`}{!dead && (t.sent_at ? ", envoyé sur WhatsApp" : ", pas encore envoyé")}</p>
              {t.extra_transaction && <p className="mt-2 text-brand">Payé deux fois. À rembourser : {t.extra_transaction}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
                {!dead && <a href={whatsapp(t.phone, `Bonjour ${t.first_name}, voici votre ticket pour « ${title} », ${when}. Montrez ce QR code à l'entrée : ${url}`)} target="_blank" rel="noreferrer" onClick={() => { markSent(t.id); }} className={t.sent_at ? "link inline-flex min-h-11 items-center" : "btn"}>{t.sent_at ? "Renvoyer sur WhatsApp" : "Envoyer sur WhatsApp"}</a>}
                <a href={`/${lang}/ticket/${t.code}`} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">Voir le ticket</a>
                {t.entered > 0 && !dead && <button type="button" disabled={busy} onClick={() => change(t, "reset")} className="link min-h-11 cursor-pointer">Remettre l&apos;entrée à zéro</button>}
                {!dead && <button type="button" disabled={busy} onClick={() => change(t, "cancel")} className="min-h-11 cursor-pointer font-medium hover:text-brand">Annuler</button>}
              </div>
            </li>
          );
        })}
      </ul>
      {found.length === 0 && <p className="font-serif text-xl text-body">Aucun ticket ne correspond.</p>}
      {found.length > list.length && <button type="button" onClick={() => setAll(true)} className="btn-line mt-4">Voir les {found.length} tickets</button>}
      {dialog}
    </div>
  );
}
