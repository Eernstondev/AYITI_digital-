import { redirect } from "next/navigation";
import { CertificateLookup } from "@/components/certificate/lookup";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function CertificateSearch({ params, searchParams }: PageProps<"/[lang]/certificat">) {
  const lang = await getLang(params);
  const number = String([(await searchParams).numero ?? ""].flat()[0]).trim().slice(0, 40);
  if (number) redirect(`/${lang}/certificat/${encodeURIComponent(number)}`);
  const t = getMessages(lang).certificate;
  return (
    <>
      <PageIntro title={t.searchTitle} text={t.searchText} />
      <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28"><CertificateLookup lang={lang} t={t} /></div>
    </>
  );
}
