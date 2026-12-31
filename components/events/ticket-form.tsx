"use client";

import { Lock, Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { PaymentCheck } from "@/components/checkout/payment-check";
import { providers } from "@/components/checkout/pay-panel";
import { Field } from "@/components/forms/field";
import { checkTicket, startTicket } from "@/lib/actions/tickets";
import type { Event } from "@/lib/events";
import { formatPrice } from "@/lib/format";
import type { Lang, Messages } from "@/lib/i18n";

type Props = { event: Event; lang: Lang; t: Messages["events"]; auth: Messages["auth"]; checkout: Messages["checkout"]; returning?: "retour" | "annule" };
const GROUP = 5;
const card = "flex cursor-pointer items-center justify-between gap-4 border border-[#8a8a8a] bg-white px-5 text-lg transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-white has-disabled:cursor-not-allowed has-disabled:border-line has-disabled:text-body has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand";

/** Choix du ticket, coordonnées et paiement, sur un seul écran. */
export function TicketForm({ event, lang, t, auth, checkout, returning }: Props) {
  const router = useRouter();
  const [type, setType] = useState(event.types.find((x) => x.left > 0)?.id ?? "");
  const [people, setPeople] = useState(1);
  const [checking, setChecking] = useState(returning === "retour");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(returning === "annule" ? checkout.cancelled : "");
  const chosen = event.types.find((x) => x.id === type);
  const most = Math.min(GROUP, chosen?.left ?? 1);
  const total = (chosen?.price ?? 0) * people;

  // Retour avec le bouton « précédent » du navigateur : le formulaire redevient utilisable.
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const open = (code: string) => router.push(`/${lang}/ticket/${code}`);

  async function buy(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries([...new FormData(e.currentTarget)].map(([key, value]) => [key, String(value)]));
    setBusy(true);
    setError("");
    const result = await startTicket(event.slug, lang, { ...form, type, people: String(people) }).catch(() => ({ problem: "error" as const }));
    if ("url" in result) return window.location.assign(result.url);
    if ("code" in result) return open(result.code);
    setBusy(false);
    setError(t.errors[result.problem]);
    if (result.problem === "soldOut") router.refresh();
  }

  if (checking) {
    return (
      <section className="inset pb-24">
        <span aria-hidden className="mark" />
        <h2 className="mt-8 mb-4 text-3xl sm:text-4xl">{t.checkTitle}</h2>
        <PaymentCheck t={checkout} check={() => checkTicket(event.slug)} onPaid={(result) => open(result.code)} onFailed={() => { setChecking(false); setError(checkout.failed); }} />
      </section>
    );
  }
  return (
    <form onSubmit={buy} className="inset bg-soft py-14 sm:py-20">
      <div className="flex max-w-[44rem] flex-col gap-10">
        <fieldset>
          <legend className="mb-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{t.choose}</legend>
          <div className="flex flex-col gap-3">
            {event.types.map((x) => (
              <label key={x.id} className={`${card} min-h-20 py-3`}>
                <input type="radio" name="choice" value={x.id} checked={type === x.id} disabled={x.left === 0 || busy} onChange={() => { setType(x.id); setPeople(Math.min(people, x.left)); }} className="sr-only" />
                <span className="min-w-0"><strong className="block text-xl [overflow-wrap:anywhere]">{x.name}</strong>{x.left === 0 ? t.soldOut : x.left <= 20 && t.left.replace("{n}", String(x.left))}</span>
                <strong className="shrink-0 text-2xl tracking-[-0.03em]">{x.price === 0 ? t.free : formatPrice(x.price)}</strong>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <h3 className="text-xl" id="people">{t.people}</h3>
          <div className="mt-3 flex items-center gap-5" role="group" aria-labelledby="people">
            <button type="button" aria-label={t.less} disabled={people <= 1 || busy} onClick={() => setPeople(people - 1)} className="btn-line size-14 px-0 disabled:border-line disabled:text-line"><Minus aria-hidden /></button>
            <output aria-live="polite" className="w-10 text-center text-4xl font-bold">{people}</output>
            <button type="button" aria-label={t.more} disabled={people >= most || busy} onClick={() => setPeople(people + 1)} className="btn-line size-14 px-0 disabled:border-line disabled:text-line"><Plus aria-hidden /></button>
          </div>
          <p className="mt-3 text-body">{t.peopleHint}</p>
        </div>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-5 text-xl font-bold tracking-[-0.03em]">{t.you}</legend>
          <Field label={auth.firstName} name="first_name" autoComplete="given-name" pattern=".*\S.*" maxLength={60} required />
          <Field label={auth.lastName} name="last_name" autoComplete="family-name" pattern=".*\S.*" maxLength={60} required />
          <Field label={auth.email} name="email" type="email" autoComplete="email" required />
          <Field label={t.phone} name="phone" type="tel" autoComplete="tel" placeholder="+509" pattern="[+0-9 \(\)\-]{8,20}" title={auth.phoneHint} required />
        </fieldset>

        {total > 0 && (
          <fieldset>
            <legend className="mb-4 text-xl font-bold tracking-[-0.03em]">{t.payWith}</legend>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(providers).map(([value, name], i) => (
                <label key={value} className={`${card} min-h-16 justify-center text-xl font-bold`}><input type="radio" name="method" value={value} defaultChecked={i === 0} disabled={busy} className="sr-only" />{name}</label>
              ))}
            </div>
          </fieldset>
        )}

        <div>
          <p className="flex items-end justify-between gap-4 text-xl">{t.total}<strong className="text-5xl leading-none tracking-[-0.05em] sm:text-6xl">{total === 0 ? t.free : formatPrice(total)}</strong></p>
          {error && <p role="alert" className="mt-6 bg-ink px-5 py-4 text-white">{error}</p>}
          <button disabled={busy || !chosen} className="btn mt-6 min-h-16 w-full text-xl"><span role="status">{busy ? t.wait : total === 0 ? t.confirmFree : t.pay.replace("{price}", formatPrice(total))}</span></button>
          {total > 0 && <p className="mt-4 flex items-center justify-center gap-2 text-body"><Lock aria-hidden className="size-4" />{checkout.secure}</p>}
        </div>
      </div>
    </form>
  );
}
