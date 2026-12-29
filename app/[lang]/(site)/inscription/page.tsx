import Link from "next/link";
import { SignupFields } from "@/components/forms/account-fields";
import { DemoForm } from "@/components/forms/demo-form";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function SignupPage({ params }: PageProps<"/[lang]/inscription">) {
  const lang = await getLang(params);
  const t = getMessages(lang).auth;
  return (
    <>
      <PageIntro title={t.signup} text={t.signupText} />
      <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28">
        <div className="max-w-lg">
          <DemoForm submit={t.signupSubmit} done={t.demoDone} next={{ href: `/${lang}/espace`, label: t.openDemo }}>
            <SignupFields t={t} lang={lang} />
          </DemoForm>
          <p className="mt-6"><Link href={`/${lang}/connexion`} className="link inline-flex min-h-11 items-center">{t.hasAccount}</Link></p>
        </div>
      </div>
    </>
  );
}
