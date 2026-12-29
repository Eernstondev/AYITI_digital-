import Link from "next/link";
import { DemoForm } from "@/components/forms/demo-form";
import { Field } from "@/components/forms/field";
import { getLang, getMessages, langNames, langs } from "@/lib/i18n";

export default async function SignupPage({ params }: PageProps<"/[lang]/inscription">) {
  const lang = await getLang(params);
  const t = getMessages(lang).auth;
  return (
    <div className="wrap max-w-lg py-16">
      <h1 className="mb-2 text-4xl">{t.signup}</h1>
      <p className="mb-8 text-body">{t.signupText}</p>
      <DemoForm submit={t.signupSubmit} done={t.demoDone} next={{ href: `/${lang}/espace`, label: t.openDemo }}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.firstName} name="first_name" autoComplete="given-name" required />
          <Field label={t.lastName} name="last_name" autoComplete="family-name" required />
        </div>
        <Field label={t.email} name="email" type="email" autoComplete="email" required />
        <Field label={t.password} name="password" type="password" autoComplete="new-password" minLength={8} hint={t.passwordHint} required />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.country} name="country" autoComplete="country-name" defaultValue="Haïti" required />
          <label className="flex flex-col gap-1.5 font-medium">{t.language}
            <select name="locale" defaultValue={lang} className="field font-normal">{langs.map((l) => <option key={l} value={l}>{langNames[l]}</option>)}</select>
          </label>
        </div>
      </DemoForm>
      <p className="mt-6"><Link href={`/${lang}/connexion`} className="font-semibold text-brand hover:underline">{t.hasAccount}</Link></p>
    </div>
  );
}
