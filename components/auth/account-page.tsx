"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang, Messages } from "@/lib/i18n";
import { type AccountStep, AccountSteps } from "./account-steps";

/** Pages « Créer un compte » et « Connexion ». */
export function AccountPage({ auth, lang, start }: { auth: Messages["auth"]; lang: Lang; start: "signup" | "login" }) {
  const router = useRouter();
  const [step, setStep] = useState<AccountStep>(start);
  return (
    <div className="pt-10 pb-20 sm:pt-20 sm:pb-28">
      <h1 className="wrap title">{{ signup: auth.signup, code: auth.code, login: auth.login }[step]}</h1>
      <div className="inset mt-8 sm:mt-10">
        <AccountSteps auth={auth} lang={lang} step={step} onStep={(to) => { setStep(to); window.scrollTo(0, 0); }} onDone={() => router.push(`/${lang}/espace`)} />
      </div>
    </div>
  );
}
