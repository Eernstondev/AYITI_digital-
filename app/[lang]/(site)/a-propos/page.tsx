import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function AboutPage({ params }: PageProps<"/[lang]/a-propos">) {
  const t = getMessages(await getLang(params)).about;
  return (
    <>
      <PageIntro title={t.title} text={t.text} />
      <div className="wrap pt-8 pb-28 *:first:border-0">
        {t.rows.map((row) => (
          <section key={row.title} className="grid gap-2 border-t border-line py-10 md:grid-cols-[1fr_2fr] md:gap-12">
            <h2 className="text-2xl">{row.title}</h2>
            <p className="max-w-2xl text-lg leading-relaxed text-body">{row.text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
