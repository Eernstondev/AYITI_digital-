import type { Metadata } from "next";
import { renderSVG } from "uqr";
import { CertificateLookup } from "@/components/certificate/lookup";
import { PrintButton } from "@/components/certificate/print-button";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { getVisitor } from "@/lib/supabase/visitor";

export const metadata: Metadata = { robots: { index: false } };
type Certificate = { number: string; student_name: string; course_title: string; issued_at: string; is_valid: boolean };

/** Page publique ouverte par le QR code : elle prouve que le certificat est vrai. */
export default async function CertificatePage({ params }: PageProps<"/[lang]/certificat/[numero]">) {
  const lang = await getLang(params);
  const t = getMessages(lang).certificate;
  const number = decodeURIComponent((await params).numero).slice(0, 40);
  const found = await getVisitor()?.rpc("verify_certificate", { p_number: number });
  if (!found || found.error) throw new Error(`Certificat : ${found?.error?.message ?? "base non configurée"}`);
  const certificate = (found.data as Certificate[])[0];

  if (!certificate) {
    return (
      <>
        <PageIntro title={t.notFound} text={t.notFoundText} />
        <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28"><CertificateLookup lang={lang} t={t} value={number} /></div>
      </>
    );
  }
  const date = new Date(certificate.issued_at).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "America/Port-au-Prince" });
  const address = `${siteUrl}/${lang}/certificat/${certificate.number}`;
  return (
    <div data-certificate className="wrap pt-8 pb-20 sm:pt-14 sm:pb-28 print:max-w-none print:p-0">
      <p role="status" className={`mb-8 max-w-3xl font-serif text-xl sm:text-2xl print:hidden ${certificate.is_valid ? "" : "bg-ink p-6 text-white"}`}>
        {(certificate.is_valid ? t.valid : t.revoked).replace("{name}", certificate.student_name)}
      </p>
      <article className="certificate relative flex flex-col border border-line bg-white sm:aspect-[297/210]">
        <div aria-hidden className="h-5 bg-brand sm:absolute sm:inset-y-0 sm:left-0 sm:h-auto sm:w-[7%]" />
        <div className="flex flex-1 flex-col p-6 sm:py-[5%] sm:pr-[6%] sm:pl-[13%]">
          <p className="text-2xl font-bold tracking-[-0.02em]">AD Academy</p>
          <p className="mt-10 font-serif text-xl sm:mt-auto">{t.title}</p>
          <h1 className="mt-2 text-[12vw] leading-[0.95] tracking-[-0.05em] [overflow-wrap:anywhere] sm:text-[clamp(2.6rem,6.4vw,5rem)] print:text-[4.6rem]">{certificate.student_name}</h1>
          <p className="mt-6 font-serif text-xl">{t.completed}</p>
          <p className="mt-1 text-3xl leading-tight font-bold tracking-[-0.03em] text-brand sm:text-4xl">{certificate.course_title}</p>
          <div className="mt-10 flex items-end justify-between gap-6 sm:mt-auto">
            <div>
              <p className="font-semibold">Elien Ernston</p><p className="text-body">{t.founder}</p>
              <p className="mt-4">{date}</p><p className="text-body">{certificate.number}</p>
            </div>
            <div role="img" aria-label={t.qr} className="w-24 shrink-0 sm:w-32 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: renderSVG(address, { border: 0 }) }} />
          </div>
          <p className="mt-6 text-xs text-body">{t.notDiploma}</p>
        </div>
      </article>
      {certificate.is_valid && <div className="mt-8 flex flex-wrap items-center gap-5 print:hidden"><PrintButton label={t.print} /><p className="max-w-md text-body">{t.share}</p></div>}
    </div>
  );
}
