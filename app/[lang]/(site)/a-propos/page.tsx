import { PageIntro } from "@/components/layout/page-intro";
import { RedBar } from "@/components/layout/red-bar";
import { getLang, getMessages } from "@/lib/i18n";

export default async function AboutPage({ params }: PageProps<"/[lang]/a-propos">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  return (
    <>
      <PageIntro title={m.about.title} text={m.about.text} />
      <div className="inset pt-14 pb-16 sm:pt-20 sm:pb-24">
        {m.about.rows.map((row) => (
          <section key={row.title} className="mb-10 last:mb-0 sm:mb-14">
            <h2 className="mb-3 text-2xl sm:text-3xl">{row.title}</h2>
            <p className="letter">{row.text}</p>
          </section>
        ))}
      </div>
      <RedBar href={`/${lang}/formations`} label={m.nav.courses} text={m.home.start} />
      <div className="h-16 sm:h-24" />
    </>
  );
}
