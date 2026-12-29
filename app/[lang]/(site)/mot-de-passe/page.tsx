import { ResetForm } from "@/components/auth/reset-form";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function ResetPage({ params }: PageProps<"/[lang]/mot-de-passe">) {
  const lang = await getLang(params);
  const t = getMessages(lang).auth;
  return (
    <>
      <PageIntro title={t.reset} text={t.resetText} />
      <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28">
        <div className="max-w-md"><ResetForm auth={t} lang={lang} /></div>
      </div>
    </>
  );
}
