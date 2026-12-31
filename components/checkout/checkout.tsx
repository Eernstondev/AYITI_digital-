"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type AccountStep, AccountSteps } from "@/components/auth/account-steps";
import { openCurtain } from "@/components/motion/curtain";
import { checkPayment } from "@/lib/actions/payment";
import type { Lang, Messages } from "@/lib/i18n";
import type { Receipt } from "@/lib/learning";
import { JoinCourse } from "./join-course";
import { PaymentCheck } from "./payment-check";
import { PayPanel, providers } from "./pay-panel";

type Step = AccountStep | "join" | "pay" | "check" | "done";
type Props = { t: Messages["checkout"]; auth: Messages["auth"]; lang: Lang; slug: string; title: string; duration: string; price: string; free: boolean; signedIn: boolean; returning?: "retour" | "annule"; back: string; next: string };

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

/** Parcours d'achat : compte, code reçu par e-mail, puis paiement du cours choisi. Un étudiant connecté arrive directement au paiement. */
export function Checkout({ t, auth, lang, slug, title, duration, price, free, signedIn, returning, back, next }: Props) {
  const afterAccount = free ? "join" : "pay";
  const [step, setStep] = useState<Step>(!signedIn ? "signup" : returning === "retour" && !free ? "check" : afterAccount);
  const [path, setPath] = useState<Step[]>(signedIn ? [] : ["signup", "code"]);
  const [paid, setPaid] = useState<{ receipt: Receipt; name: string }>();
  const [notice, setNotice] = useState(returning === "annule" ? t.cancelled : undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const [moved, setMoved] = useState(false);

  // La page remonte et le curseur se place sur la nouvelle étape.
  useEffect(() => {
    if (!moved) return;
    window.scrollTo(0, 0);
    if (step !== "code") heading.current?.focus({ preventScroll: true });
  }, [step, moved]);

  const go = (to: Step) => {
    setMoved(true);
    setStep(to);
  };

  const account = step === "signup" || step === "code" || step === "login";
  const steps: Step[] = [...(step === "login" ? (["login"] as const) : path), ...(free ? [] : (["pay"] as const))];
  const total = steps.length;
  const position = steps.indexOf(step === "check" ? "pay" : step) + 1;
  const name = paid?.name ?? "";
  const values = { name, price, provider: providers[paid?.receipt.method as keyof typeof providers] ?? "" };
  const heads = { signup: auth.signup, code: auth.code, login: auth.login, join: t.check, pay: t.pay, check: t.check, done: name ? fill(t.done, values) : t.thanks };

  return (
    <div className="overflow-x-clip pb-20 sm:pb-28">
      <div aria-hidden className="h-1 origin-left bg-brand transition-transform duration-700 ease-out" style={{ transform: `scaleX(${step === "done" || step === "join" ? 1 : position / (total + 1)})` }} />
      <div key={account ? "account" : step} className={moved ? "arrive" : undefined}>
        <p className="wrap mt-8 mb-6 text-lg sm:mt-16">
          <Link href={back} className="link inline-flex min-h-11 items-center">{title}</Link>
          <span className="block text-body">{price}{position > 0 && total > 1 && `, ${fill(t.step, { n: String(position), total: String(total) })}`}</span>
        </p>
        <h1 ref={heading} tabIndex={-1} className="wrap title outline-none [overflow-wrap:anywhere]">{heads[step]}</h1>

        <div className="inset mt-8 sm:mt-10">
          {account && (
            <AccountSteps auth={auth} lang={lang} step={step} loginText={t.loginText} onStep={(to) => go(to)} onDone={(from) => { setPath(from === "login" ? ["login"] : ["signup", "code"]); go(afterAccount); }} />
          )}

          <div className="max-w-[44rem] font-serif text-xl leading-[1.6] sm:text-2xl">
            {step === "check" && (
              <PaymentCheck t={t} check={() => checkPayment(slug)} onPaid={(result) => { setPaid(result); go("done"); }} onFailed={() => { setNotice(t.failed); go("pay"); }} />
            )}

            {step === "join" && <JoinCourse t={t} slug={slug} onDone={() => go("done")} />}

            {step === "done" && (
              <>
                <svg aria-hidden viewBox="0 0 48 36" className="mb-8 h-14 fill-none stroke-brand stroke-[6]"><path d="M3 18 17 32 45 4" pathLength={1} className="draw" /></svg>
                <p className="letter">{free ? t.doneFree : fill(t.doneText, values)}</p>
                {paid && (
                  <dl className="mt-8 flex flex-col gap-1 font-sans text-base">
                    {[[t.receiptCourse, title], [t.receiptAmount, `${price}, ${values.provider}`], [t.receiptNumber, paid.receipt.transaction], [t.receiptDate, new Date(paid.receipt.date).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "America/Port-au-Prince" })]].map(([label, value]) => (
                      <div key={label} className="flex gap-3"><dt className="w-28 shrink-0 text-body">{label}</dt><dd className="min-w-0 font-medium [overflow-wrap:anywhere]">{value}</dd></div>
                    ))}
                    <button type="button" onClick={() => window.print()} className="link mt-2 inline-flex min-h-11 cursor-pointer items-center self-start print:hidden">{t.print}</button>
                  </dl>
                )}
                <Link href={next} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openCurtain({ href: next, line: name ? fill(t.welcome, values) : t.welcomeAnyone, title }); }} className="btn mt-8 min-h-14 font-sans text-lg print:hidden">{free ? t.startCourse : t.openSpace}</Link>
              </>
            )}
          </div>
        </div>
        {step === "pay" && <PayPanel t={t} lang={lang} slug={slug} title={title} duration={duration} price={price} notice={notice} onPaid={() => go("check")} onLogin={() => go("login")} />}
      </div>
    </div>
  );
}
