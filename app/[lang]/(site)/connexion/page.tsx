import Link from "next/link";
import { LoginFields } from "@/components/forms/account-fields";
import { DemoForm } from "@/components/forms/demo-form";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function LoginPage({ params }: PageProps<"/[lang]/connexion">) {
  const lang = await getLang(params);
  const t = getMessages(lang).auth;
  return (
    <>
      <PageIntro title={t.login} />
      <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28">
        <div className="max-w-md">
          <DemoForm submit={t.loginSubmit} done={t.demoDone} next={{ href: `/${lang}/espace`, label: t.openDemo }}>
            <LoginFields t={t} />
          </DemoForm>
          <p className="mt-8 flex flex-col items-start gap-1">
            <Link href={`/${lang}/mot-de-passe`} className="link inline-flex min-h-11 items-center">{t.forgot}</Link>
            <Link href={`/${lang}/inscription`} className="link inline-flex min-h-11 items-center">{t.noAccount}</Link>
          </p>
        </div>
      </div>
    </>
  );
}
