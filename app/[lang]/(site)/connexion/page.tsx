import Link from "next/link";
import { DemoForm } from "@/components/forms/demo-form";
import { Field } from "@/components/forms/field";
import { getLang, getMessages } from "@/lib/i18n";

export default async function LoginPage({ params }: PageProps<"/[lang]/connexion">) {
  const lang = await getLang(params);
  const t = getMessages(lang).auth;
  return (
    <div className="wrap max-w-md py-16">
      <h1 className="mb-8 text-4xl">{t.login}</h1>
      <DemoForm submit={t.loginSubmit} done={t.demoDone} next={{ href: `/${lang}/espace`, label: t.openDemo }}>
        <Field label={t.email} name="email" type="email" autoComplete="email" required />
        <Field label={t.password} name="password" type="password" autoComplete="current-password" required />
      </DemoForm>
      <p className="mt-6 flex flex-col gap-2">
        <Link href={`/${lang}/mot-de-passe`} className="font-semibold text-brand hover:underline">{t.forgot}</Link>
        <Link href={`/${lang}/inscription`} className="font-semibold text-brand hover:underline">{t.noAccount}</Link>
      </p>
    </div>
  );
}
