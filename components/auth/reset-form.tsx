"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Field } from "@/components/forms/field";
import { type AuthResult, requestReset, resetPassword } from "@/lib/actions/auth";
import type { Lang, Messages } from "@/lib/i18n";

/** Mot de passe oublié : un code par e-mail, puis un nouveau mot de passe. */
export function ResetForm({ auth, lang }: { auth: Messages["auth"]; lang: Lang }) {
  const router = useRouter();
  const [email, setEmail] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const address = email ?? String(form.get("email")).trim();
    setBusy(true);
    setMessage(undefined);
    const action = email ? resetPassword(email, String(form.get("code")), String(form.get("password"))) : requestReset(address);
    const result = await action.catch((): AuthResult => ({ ok: false, error: "error" }));
    setBusy(false);
    if (!result.ok) return setMessage(auth.errors[result.error]);
    if (email) router.push(`/${lang}/espace`);
    else setEmail(address);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {message && <p role="alert" className="bg-ink px-4 py-3 text-white">{message}</p>}
      {email ? (
        <>
          <p role="status" className="letter [overflow-wrap:anywhere]">{auth.resetSent.replace("{email}", email)}</p>
          <Field label={auth.code} name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" title={auth.codeHint} maxLength={8} autoFocus required />
          <Field label={auth.newPassword} name="password" type="password" autoComplete="new-password" minLength={8} hint={auth.passwordHint} required />
        </>
      ) : (
        <Field key="email" label={auth.email} name="email" type="email" autoComplete="email" required />
      )}
      <button disabled={busy} className="btn min-h-14 text-lg">{busy ? auth.wait : email ? auth.savePassword : auth.resetSubmit}</button>
    </form>
  );
}
