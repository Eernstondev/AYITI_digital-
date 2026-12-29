"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { LoginFields, SignupFields } from "@/components/forms/account-fields";
import { type AuthResult, resendCode, signIn, signUp, verifyCode } from "@/lib/actions/auth";
import type { Lang, Messages } from "@/lib/i18n";

export type AccountStep = "signup" | "code" | "login";
type Props = {
  auth: Messages["auth"]; lang: Lang; step: AccountStep; loginText?: string;
  onStep: (step: AccountStep) => void; onDone: (from: "signup" | "login") => void;
};

/** Création de compte, code reçu par e-mail et connexion. Utilisé sur les pages de compte et pendant un achat. */
export function AccountSteps({ auth, lang, step, loginText, onStep, onDone }: Props) {
  const [info, setInfo] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();

  const move = (to: AccountStep) => {
    setMessage(undefined);
    onStep(to);
  };
  async function send(email: string, action: () => Promise<AuthResult>, done: () => void) {
    setBusy(true);
    setMessage(undefined);
    const result = await action().catch((): AuthResult => ({ ok: false, error: "error" }));
    setBusy(false);
    if (result.ok) return done();
    if (result.error === "unconfirmed") {
      await resendCode(email).catch(() => null);
      return move("code");
    }
    setMessage(auth.errors[result.error]);
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([key, value]) => [key, String(value)]));
    if (step === "code") return send(info.email, () => verifyCode(info.email, values.code), () => onDone("signup"));
    const { password, ...rest } = values;
    const kept = { ...info, ...rest, email: values.email.trim() };
    setInfo(kept);
    if (step === "signup") return send(kept.email, () => signUp({ ...kept, password }), () => move("code"));
    return send(kept.email, () => signIn(kept.email, password), () => onDone("login"));
  }

  const notice = message && <p role="alert" className="bg-ink px-4 py-3 text-white">{message}</p>;
  const link = "link inline-flex min-h-11 cursor-pointer items-center text-left";

  if (step === "code") {
    return (
      <form onSubmit={submit} className="arrive flex max-w-lg flex-col items-start gap-5">
        <p className="letter mb-4 [overflow-wrap:anywhere]">{auth.codeText.replace("{email}", info.email ?? "")}</p>
        {notice}
        <input name="code" aria-label={auth.code} onChange={(e) => { if (/^\d{8}$/.test(e.target.value)) e.target.form?.requestSubmit(); }} autoFocus
          inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" title={auth.codeHint} maxLength={8} required
          className="field h-20 text-center text-3xl font-bold tracking-[0.15em] sm:text-4xl" />
        <button disabled={busy} className="btn min-h-14 w-full text-lg">{busy ? auth.wait : auth.confirm}</button>
        <div className="flex flex-col items-start">
          <button type="button" disabled={busy} onClick={() => send(info.email, () => resendCode(info.email), () => setMessage(auth.resent))} className={link}>{auth.resend}</button>
          <button type="button" onClick={() => move("signup")} className={link}>{auth.changeEmail}</button>
        </div>
      </form>
    );
  }
  const signup = step === "signup";
  return (
    <div className={signup ? "max-w-lg" : "max-w-md"}>
      {(signup || loginText) && <p className="letter mb-10">{signup ? auth.signupText : loginText}</p>}
      <form onSubmit={submit} className="flex flex-col gap-5">
        {notice}
        {signup ? <SignupFields t={auth} lang={lang} values={info} /> : <LoginFields t={auth} email={info.email} />}
        <button disabled={busy} className="btn min-h-14 text-lg">{busy ? auth.wait : signup ? auth.signupSubmit : auth.loginSubmit}</button>
      </form>
      <p className="mt-6 flex flex-col items-start">
        {!signup && <Link href={`/${lang}/mot-de-passe`} className={link}>{auth.forgot}</Link>}
        <button type="button" onClick={() => move(signup ? "login" : "signup")} className={link}>{signup ? auth.hasAccount : auth.noAccount}</button>
      </p>
    </div>
  );
}
