import { Search } from "lucide-react";
import Link from "next/link";
import { Greeting } from "@/components/home/greeting";
import { LearnField } from "@/components/home/learn-field";
import { departments } from "@/lib/demo/taxonomy";
import { getLang, getMessages } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.home;

  return (
    <>
      <form action={`/${lang}/formations`} className="pt-10 pb-20 sm:pt-20 lg:pb-36">
        <h1 className="wrap text-[17vw] leading-[0.95] font-bold tracking-[-0.05em] sm:text-[clamp(3.6rem,9vw,7rem)]"><label htmlFor="q">{t.start}</label></h1>
        <div className="unfold mt-5 ml-6 flex bg-brand text-[11vw] text-white has-[input:focus-visible]:bg-ink sm:mt-6 sm:ml-[18vw] sm:text-[clamp(3.6rem,9vw,7rem)]">
          <LearnField examples={t.examples} className="h-[2em] min-w-0 flex-1 bg-transparent px-[0.3em] font-bold tracking-[-0.045em] caret-white outline-none placeholder:text-white/75 sm:h-[1.6em]" />
          <button aria-label={m.catalog.search} className="grid w-[2em] shrink-0 cursor-pointer place-items-center bg-ink transition-colors hover:bg-neutral-700 focus-visible:-outline-offset-8 focus-visible:outline-white active:bg-neutral-700 sm:w-[1.6em]"><Search aria-hidden className="size-[0.6em] sm:size-[0.45em]" /></button>
        </div>
        <p className="mx-6 mt-7 max-w-sm text-lg leading-relaxed text-body sm:mt-8 sm:ml-[18vw]">{t.text}</p>
      </form>

      <section className="px-6 pb-24 sm:pl-[18vw] lg:pb-44">
        <div className="max-w-[36rem] font-serif text-xl leading-[1.6] sm:text-2xl sm:leading-[1.65]">
          <p className="mb-[0.8em] text-[2.1rem] leading-tight sm:mb-[1em] sm:text-2xl"><Greeting morning={t.morning} evening={t.evening} /></p>
          {t.letter.map((p) => <p key={p} className="mb-[1em]">{p}</p>)}
          <p className="mt-10 leading-snug"><strong className="font-semibold">Elien Ernston</strong><br /><span className="text-body">{t.founder}</span></p>
        </div>
      </section>

      <section className="bg-soft px-6 py-14 sm:pl-[18vw] lg:py-20">
        <h2 className="text-2xl">{m.nav.departments}</h2>
        <ul className="mt-6 grid max-w-4xl gap-x-10 gap-y-2 sm:grid-cols-2 sm:gap-y-6 lg:grid-cols-3">
          {departments.map(({ slug, name }) => (
            <li key={slug} className="group relative py-2">
              <Link href={`/${lang}/departements/${slug}`} className="text-lg font-bold tracking-[-0.02em] transition-colors group-hover:text-brand after:absolute after:inset-0">{name}</Link>
              <p className="text-body">{m.departments.items[slug].short}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
