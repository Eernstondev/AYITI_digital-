import type { Metadata } from "next";
import { Certificate } from "@/components/certificate/certificate";
import { CertificateLookup } from "@/components/certificate/lookup";
import { DownloadButton } from "@/components/certificate/download-button";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { getVisitor } from "@/lib/supabase/visitor";
import type { Level } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
type Row = { number: string; student_name: string; course_title: string; issued_at: string; level: Level; hours: number; is_valid: boolean };

/** Page publique ouverte par le QR code : elle prouve que le certificat est vrai. */
export default async function CertificatePage({ params }: PageProps<"/[lang]/certificat/[numero]">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.certificate;
  const number = decodeURIComponent((await params).numero).slice(0, 40);
  const found = await getVisitor()?.rpc("certificate_card", { p_number: number });
  if (!found || found.error) throw new Error(`Certificat : ${found?.error?.message ?? "base non configurée"}`);
  const row = (found.data as Row[])[0];

  if (!row) {
    return (
      <>
        <PageIntro title={t.notFound} text={t.notFoundText} />
        <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28"><CertificateLookup lang={lang} t={t} value={number} /></div>
      </>
    );
  }
  const date = new Date(row.issued_at).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "America/Port-au-Prince" });
  return (
    <div data-certificate className="wrap pt-8 pb-20 sm:pt-14 sm:pb-28 print:m-0 print:max-w-none print:p-0">
      <h1 className="sr-only">{t.big} {row.number}</h1>
      <p role="status" className={`mb-8 max-w-3xl font-serif text-xl sm:text-2xl print:hidden ${row.is_valid ? "" : "bg-ink p-6 text-white"}`}>
        {(row.is_valid ? t.valid : t.revoked).replace("{name}", row.student_name).replace("{course}", row.course_title)}
      </p>
      {row.is_valid && (
        <>
          <Certificate t={t} name={row.student_name} course={row.course_title} date={date} number={row.number}
            duration={row.hours > 0 ? t.hours.replace("{n}", String(row.hours).replace(".", lang === "en" ? "." : ",")) : ""} level={m.levels[row.level]} address={`${siteUrl}/${lang}/certificat/${row.number}`} />
          <div className="mt-8 flex flex-wrap items-center gap-5 print:hidden"><DownloadButton label={t.print} name={`Certificat-Ayiti-Digital-${row.number}`} /><p className="max-w-md text-body">{t.share}</p></div>
          <p className="mt-8 text-sm text-body print:hidden">{t.notDiploma}</p>
        </>
      )}
    </div>
  );
}
