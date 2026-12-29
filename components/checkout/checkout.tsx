"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { LoginFields, SignupFields } from "@/components/forms/account-fields";
import { openCurtain } from "@/components/motion/curtain";
import type { Lang, Messages } from "@/lib/i18n";
import type { Purchase } from "@/lib/orders";
import { PaymentCheck } from "./payment-check";
import { PayPanel, providers } from "./pay-panel";

type Step = "signup" | "code" | "login" | "pay" | "check" | "done";
type Props = { t: Messages["checkout"]; auth: Messages["auth"]; lang: Lang; slug: string; title: string; duration: string; price: string; free: boolean; returning?: "retour" | "annule"; back: string; next: string };

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

/** Parcours d'achat : compte, code reçu par e-mail, puis paiement du cours choisi. Les comptes sont encore une démonstration, le paiement passe par Tranzak. */
export function Checkout({ t, auth, lang, slug, title, duration, price, free, returning, back, next }: Props) {
  const [step, setStep] = useState<Step>(returning === "retour" ? "check" : returning === "annule" ? "pay" : "signup");
  const [info, setInfo] = useState<Record<string, string>>();
  const [receipt, setReceipt] = useState<Purchase>();
  const [notice, setNotice] = useState(returning === "annule" ? t.cancelled : undefined);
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
  const enter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === "signup") {
      const form = new FormData(e.currentTarget);
      form.delete("password");
      setInfo(Object.fromEntries([...form].map(([key, value]) => [key, String(value).trim()])));
      go("code");
    } else {
      if (step === "login") setInfo(undefined);
      go(free ? "done" : "pay");
    }
  };

  const account = step === "signup" || step === "login";
  // Avec un compte existant, il n'y a pas de code à entrer.
  const steps: Step[] = step === "login" || ((step === "pay" || step === "check") && !info) ? ["login"] : ["signup", "code"];
  if (!free) steps.push("pay");
  const total = steps.length;
  const position = steps.indexOf(step === "check" ? "pay" : step) + 1;
  const name = (receipt?.name ?? info?.first_name ?? "").split(" ")[0];
  const values = { name, email: info?.email ?? "", price, provider: providers[receipt?.method as keyof typeof providers] ?? "" };
  const heads = { signup: auth.signup, code: t.code, login: auth.login, pay: t.pay, check: t.check, done: name ? fill(t.done, values) : t.thanks };

  return (
    <div className="overflow-x-clip pb-20 sm:pb-28">
      <div aria-hidden className="h-1 origin-left bg-brand transition-transform duration-700 ease-out" style={{ transform: `scaleX(${step === "done" ? 1 : position / (total + 1)})` }} />
      <div key={step} className={moved ? "arrive" : undefined}>
        <p className="wrap mt-8 mb-6 text-lg sm:mt-16">
          <Link href={back} className="link inline-flex min-h-11 items-center">{title}</Link>
          <span className="block text-body">{price}{step !== "done" && total > 1 && `, ${fill(t.step, { n: String(position), total: String(total) })}`}</span>
        </p>
        <h1 ref={heading} tabIndex={-1} className="wrap title outline-none [overflow-wrap:anywhere]">{heads[step]}</h1>

        <div className="inset mt-8 sm:mt-10">
          {account && (
            <div className="max-w-lg">
              <p className="letter mb-10">{step === "signup" ? auth.signupText : t.loginText}</p>
              <form onSubmit={enter} className="flex flex-col gap-5">
                {step === "signup" ? <SignupFields t={auth} lang={lang} values={info} /> : <LoginFields t={auth} />}
                <button className="btn min-h-14 text-lg">{step === "signup" ? auth.signupSubmit : auth.loginSubmit}</button>
              </form>
              <button type="button" onClick={() => go(step === "signup" ? "login" : "signup")} className="link mt-6 inline-flex min-h-11 cursor-pointer items-center text-left">{step === "signup" ? auth.hasAccount : auth.noAccount}</button>
            </div>
          )}

          {step === "code" && (
            <form onSubmit={enter} className="flex max-w-lg flex-col items-start gap-5">
              <p className="letter mb-4 [overflow-wrap:anywhere]">{fill(t.codeText, values)}</p>
              <input ref={code} aria-label={t.code} onChange={(e) => { if (/^\d{6}$/.test(e.target.value)) e.target.form?.requestSubmit(); }} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" title={t.codeHint} maxLength={6} required className="field h-20 text-center text-4xl font-bold tracking-[0.2em]" />
              <button className="btn min-h-14 w-full text-lg">{t.confirm}</button>
              <button type="button" onClick={() => go("signup")} className="link inline-flex min-h-11 cursor-pointer items-center">{t.changeEmail}</button>
            </form>
          )}

          <div className="max-w-[44rem] font-serif text-xl leading-[1.6] sm:text-2xl">
            {step === "check" && (
              <PaymentCheck t={t} slug={slug} onPaid={(paid) => { setReceipt(paid); go("done"); }} onFailed={() => { setNotice(t.failed); go("pay"); }} />
            )}

            {step === "done" && (
              <>
                <svg aria-hidden viewBox="0 0 48 36" className="mb-8 h-14 fill-none stroke-brand stroke-[6]"><path d="M3 18 17 32 45 4" pathLength={1} className="draw" /></svg>
                <p className="letter">{free ? t.doneFree : fill(t.doneText, values)}</p>
                {receipt && (
                  <dl className="mt-8 flex flex-col gap-1 font-sans text-base">
                    {[[t.receiptCourse, title], [t.receiptAmount, `${price}, ${values.provider}`], [t.receiptNumber, receipt.transaction], [t.receiptDate, new Date(receipt.date).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long" })]].map(([label, value]) => (
                      <div key={label} className="flex gap-3"><dt className="w-28 shrink-0 text-body">{label}</dt><dd className="min-w-0 font-medium [overflow-wrap:anywhere]">{value}</dd></div>
                    ))}
                    <button type="button" onClick={() => window.print()} className="link mt-2 inline-flex min-h-11 cursor-pointer items-center self-start print:hidden">{t.print}</button>
                  </dl>
                )}
                <Link href={next} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openCurtain({ href: next, line: name ? fill(t.welcome, values) : t.welcomeAnyone, title }); }} className="btn mt-8 min-h-14 font-sans text-lg print:hidden">{free ? t.startCourse : t.openSpace}</Link>
              </>
            )}
          </div>
          {(account || step === "code") && <p className="mt-10 max-w-lg text-sm leading-relaxed text-body">{t.demo}</p>}
        </div>
        {step === "pay" && <PayPanel t={t} lang={lang} slug={slug} title={title} duration={duration} price={price} customer={info ?? {}} notice={notice} onPaid={() => go("check")} />}
      </div>
    </div>
  );
}
