import Link from "next/link";
import { DemoForm } from "@/components/forms/demo-form";
import { Field } from "@/components/forms/field";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages, langNames, langs } from "@/lib/i18n";

export default async function SignupPage({ params }: PageProps<"/[lang]/inscription">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.auth;
  return (
    <>
      <PageIntro title={t.signup} text={t.signupText} />
      <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28">
        <div className="max-w-lg">
          <DemoForm submit={t.signupSubmit} done={t.demoDone} next={{ href: `/${lang}/espace`, label: t.openDemo }}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t.firstName} name="first_name" autoComplete="given-name" required />
              <Field label={t.lastName} name="last_name" autoComplete="family-name" required />
            </div>
            <Field label={t.email} name="email" type="email" autoComplete="email" required />
            <Field label={t.phone} name="phone" type="tel" autoComplete="tel" placeholder="+509" pattern="[+0-9 \(\)\-]{8,20}" title={m.checkout.phoneHint} required />
            <Field label={t.password} name="password" type="password" autoComplete="new-password" minLength={8} hint={t.passwordHint} required />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t.country} name="country" autoComplete="country-name" defaultValue="Haïti" required />
              <label className="flex flex-col gap-1.5 font-medium">{t.language}
                <select name="locale" defaultValue={lang} className="field font-normal">{langs.map((l) => <option key={l} value={l}>{langNames[l]}</option>)}</select>
              </label>
            </div>
          </DemoForm>
          <p className="mt-6"><Link href={`/${lang}/connexion`} className="link inline-flex min-h-11 items-center">{t.hasAccount}</Link></p>
        </div>
      </div>
    </>
  );
}
