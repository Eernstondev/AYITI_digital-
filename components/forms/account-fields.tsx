import type { Messages } from "@/lib/i18n";
import { type Lang, langNames, langs } from "@/lib/langs";
import { Field } from "./field";

type Auth = Messages["auth"];

/** Cases de création de compte, les mêmes sur la page d'inscription et pendant un achat. */
export function SignupFields({ t, lang, values = {} }: { t: Auth; lang: Lang; values?: Record<string, string> }) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.firstName} name="first_name" defaultValue={values.first_name} autoComplete="given-name" pattern=".*\S.*" maxLength={60} required />
        <Field label={t.lastName} name="last_name" defaultValue={values.last_name} autoComplete="family-name" pattern=".*\S.*" maxLength={60} required />
      </div>
      <Field label={t.email} name="email" type="email" autoComplete="email" defaultValue={values.email} required />
      <Field label={t.phone} name="phone" defaultValue={values.phone} type="tel" autoComplete="tel" placeholder="+509" pattern="[+0-9 \(\)\-]{8,20}" title={t.phoneHint} required />
      <Field label={t.password} name="password" type="password" autoComplete="new-password" minLength={8} hint={t.passwordHint} required />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.country} name="country" autoComplete="country-name" defaultValue={values.country ?? "Haïti"} required />
        <label className="flex flex-col gap-1.5 font-medium">{t.language}
          <select name="locale" defaultValue={values.locale ?? lang} className="field font-normal">{langs.map((l) => <option key={l} value={l}>{langNames[l]}</option>)}</select>
        </label>
      </div>
    </>
  );
}

export function LoginFields({ t, email }: { t: Auth; email?: string }) {
  return (
    <>
      <Field label={t.email} name="email" type="email" autoComplete="email" defaultValue={email} required />
      <Field label={t.password} name="password" type="password" autoComplete="current-password" required />
    </>
  );
}
