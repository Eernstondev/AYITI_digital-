import { Search } from "lucide-react";
import Link from "next/link";
import { departments } from "@/lib/demo/taxonomy";
import { getLang, getMessages } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.home;

  return (
    <>
      <form action={`/${lang}/formations`} className="pt-14 pb-24 text-[clamp(2.6rem,9vw,7rem)] sm:pt-20 lg:pb-36">
        <h1 className="wrap leading-none font-bold tracking-[-0.045em]"><label htmlFor="q">{t.start}</label></h1>
        <div className="mt-[0.22em] ml-6 flex bg-brand text-white has-[input:focus-visible]:bg-ink sm:ml-[18vw]">
          <input id="q" type="search" name="q" placeholder={t.example} autoComplete="off" className="h-[1.6em] min-w-0 flex-1 bg-transparent px-[0.25em] font-bold tracking-[-0.045em] caret-white outline-none placeholder:text-white/75" />
          <button aria-label={m.catalog.search} className="grid w-[1.6em] shrink-0 cursor-pointer place-items-center bg-ink transition-colors hover:bg-neutral-700 focus-visible:-outline-offset-8 focus-visible:outline-white"><Search aria-hidden className="size-[0.45em]" /></button>
        </div>
        <p className="mt-8 mr-6 ml-6 max-w-sm text-lg leading-relaxed text-body sm:ml-[18vw]">{t.text}</p>
      </form>

      <section className="px-6 pb-28 sm:pl-[18vw] lg:pb-44">
        <div className="max-w-[36rem] font-serif text-[1.35rem] leading-[1.65] sm:text-2xl sm:leading-[1.65]">
          {t.letter.map((p) => <p key={p} className="mb-[1em]">{p}</p>)}
          <p className="mt-10 leading-snug"><strong className="font-semibold">Elien Ernston</strong><br /><span className="text-body">{t.founder}</span></p>
        </div>
      </section>

      <section className="bg-ink text-neutral-400 [&_:focus-visible]:outline-white">
        <div className="wrap pt-24 pb-10 lg:pt-36">
          <h2 className="sr-only">{m.nav.departments}</h2>
          <ul className="text-[1.7rem] leading-[1.3] font-medium tracking-[-0.025em] sm:text-[2.6rem] sm:leading-[1.3]">
            {departments.map(({ slug, name }) => (
              <li key={slug} className="mb-4 sm:mb-0 sm:inline">
                <Link href={`/${lang}/departements/${slug}`} className="text-white transition-colors hover:text-red-400">{name}</Link> {t.teams[slug]}{" "}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
