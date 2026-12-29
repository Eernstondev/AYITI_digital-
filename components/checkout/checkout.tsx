"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { Messages } from "@/lib/i18n";

type Step = "who" | "code" | "pay" | "done";
type Props = { t: Messages["checkout"]; title: string; price: string; free: boolean; back: string; next: string };

const providers = { moncash: "MonCash", natcash: "NatCash" };
const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

/** Parcours d'achat : qui êtes-vous, code, paiement. Démonstration : rien n'est envoyé ni enregistré. */
export function Checkout({ t, title, price, free, back, next }: Props) {
  const [step, setStep] = useState<Step>("who");
  const [who, setWho] = useState({ name: "", email: "", phone: "" });
  const [provider, setProvider] = useState<keyof typeof providers>("moncash");
  const heading = useRef<HTMLHeadingElement>(null);
  const code = useRef<HTMLInputElement>(null);
  const [moved, setMoved] = useState(false);

  // La page remonte et le curseur se place sur la nouvelle étape.
  useEffect(() => {
    if (!moved) return;
    window.scrollTo(0, 0);
    (step === "code" ? code : heading).current?.focus({ preventScroll: true });
  }, [step, moved]);

  const go = (to: Step) => {
    setMoved(true);
    setStep(to);
  };
  const submit = (to: Step) => (e: FormEvent) => {
    e.preventDefault();
    go(to);
  };

  const steps: Step[] = free ? ["who", "code"] : ["who", "code", "pay"];
  const values = { name: who.name.trim(), email: who.email.trim(), price, provider: providers[provider] };
  const line = "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4";
  const input = "field h-14 sm:text-xl";
  const button = "btn mt-3 min-h-14 font-sans text-lg";
  const quiet = "link inline-flex min-h-11 items-center self-start font-sans text-base";
  const heads = { who: t.who, code: t.code, pay: fill(t.pay, values), done: fill(t.done, values) };

  return (
    <div className="overflow-x-clip pb-20 sm:pb-28">
      <div aria-hidden className="h-1 origin-left bg-brand transition-transform duration-700 ease-out" style={{ transform: `scaleX(${step === "done" ? 1 : (steps.indexOf(step) + 1) / (steps.length + 1)})` }} />
      <div key={step} className={moved ? "arrive" : undefined}>
        <p className="wrap mt-8 mb-6 text-lg sm:mt-16">
          <Link href={back} className="link inline-flex min-h-11 items-center">{title}</Link>
          <span className="block text-body">{price}{step !== "done" && `, ${fill(t.step, { n: String(steps.indexOf(step) + 1), total: String(steps.length) })}`}</span>
        </p>
        <h1 ref={heading} tabIndex={-1} className="wrap title outline-none [overflow-wrap:anywhere]">{heads[step]}</h1>

        <div className="inset mt-8 sm:mt-10">
          <div className="max-w-[44rem] font-serif text-xl leading-[1.6] sm:text-2xl">
            {step === "who" && (
              <form onSubmit={submit("code")} className="flex flex-col gap-5">
                <p className="letter mb-3">{t.whoText}</p>
                <label className={line}><span className="shrink-0">{t.name}</span><input value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="given-name" required pattern=".*\S.*" maxLength={60} className={input} /></label>
                <label className={line}><span className="shrink-0">{t.email}</span><input type="email" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} autoComplete="email" required className={input} /></label>
                <label className={line}><span className="shrink-0">{t.phone}</span><input type="tel" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} autoComplete="tel" placeholder="+509" required pattern="[+0-9 \(\)\-]{8,20}" title={t.phoneHint} className={input} /></label>
                <button className={button}>{t.sendCode}</button>
              </form>
            )}

            {step === "code" && (
              <form onSubmit={submit(free ? "done" : "pay")} className="flex flex-col gap-5">
                <p className="letter mb-3">{fill(t.codeText, values)}</p>
                <input ref={code} aria-label={t.code} onChange={(e) => { if (/^\d{6}$/.test(e.target.value)) e.target.form?.requestSubmit(); }} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" title={t.codeHint} maxLength={6} required className="field h-20 max-w-xs text-center font-sans text-4xl font-bold tracking-[0.2em]" />
                <p className="font-sans text-base text-body">{t.codeHint}</p>
                <button className={button}>{t.confirm}</button>
                <button type="button" onClick={() => go("who")} className={`${quiet} cursor-pointer`}>{t.changeEmail}</button>
              </form>
            )}

            {step === "pay" && (
              <form onSubmit={submit("done")} className="flex flex-col gap-5">
                <fieldset>
                  <legend className="letter mb-4">{t.payText}</legend>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    {(Object.keys(providers) as (keyof typeof providers)[]).map((p) => (
                      <label key={p} className="flex min-h-16 flex-1 cursor-pointer items-center justify-center border border-[#8a8a8a] px-6 font-sans text-2xl font-bold tracking-[-0.03em] transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
                        <input type="radio" name="provider" value={p} checked={provider === p} onChange={() => setProvider(p)} className="sr-only" />{providers[p]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <p className="letter mt-3">{fill(t.payNumber, values)}</p>
                <label className="flex flex-col gap-2">{t.reference}<input required minLength={4} maxLength={80} autoComplete="off" className={`${input} max-w-md`} /></label>
                <button className={button}>{t.paid}</button>
              </form>
            )}

            {step === "done" && (
              <>
                <svg aria-hidden viewBox="0 0 48 36" className="mb-8 h-14 fill-none stroke-brand stroke-[6]"><path d="M3 18 17 32 45 4" pathLength={1} className="draw" /></svg>
                <p className="letter">{free ? t.doneFree : fill(t.doneText, values)}</p>
                <Link href={next} className="btn mt-8 min-h-14 font-sans text-lg">{free ? t.startCourse : t.openSpace}</Link>
              </>
            )}
          </div>
          <p className="mt-10 max-w-lg text-sm leading-relaxed text-body">{t.demo}</p>
        </div>
      </div>
    </div>
  );
}
