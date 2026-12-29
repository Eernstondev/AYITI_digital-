import { Search } from "lucide-react";
import Link from "next/link";
import { DepartmentList } from "@/components/department-list";
import { getLang, getMessages } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.home;

  return (
    <>
      <section className="bg-brand text-white [&_:focus-visible]:outline-white">
        <div className="wrap flex flex-col justify-between gap-14 pt-14 pb-16 sm:pt-20 lg:min-h-[38rem] lg:pt-24 lg:pb-20">
          <h1 className="max-w-5xl text-[3rem] leading-none sm:text-7xl lg:text-8xl">{t.title}</h1>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-end lg:gap-20">
            <p className="max-w-md text-lg leading-relaxed sm:text-xl sm:leading-relaxed">{t.text}</p>
            <form action={`/${lang}/formations`}>
              <label htmlFor="q" className="block text-lg font-medium">{t.search}</label>
              <div className="mt-3 flex h-16 bg-white text-ink">
                <input id="q" type="search" name="q" placeholder={m.catalog.placeholder} className="min-w-0 flex-1 bg-transparent px-5 text-lg outline-offset-0 placeholder:text-body" />
                <button aria-label={m.catalog.search} className="grid w-16 shrink-0 cursor-pointer place-items-center bg-ink text-white transition-colors hover:bg-neutral-700"><Search aria-hidden className="size-5" /></button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="wrap py-20 lg:py-32">
          <h2 className="max-w-4xl text-3xl leading-[1.18] sm:text-5xl sm:leading-[1.14]">{t.about}</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-20">
            <p className="max-w-2xl text-lg leading-relaxed text-neutral-300">{t.aboutText}</p>
            <div className="flex flex-col items-start gap-4">
              <p><strong className="block font-head text-2xl font-semibold">Elien Ernston</strong><span className="text-neutral-300">{t.founder}</span></p>
              <Link href={`/${lang}/a-propos`} className="inline-flex min-h-11 items-center underline decoration-white/40 underline-offset-8 transition-colors hover:decoration-white">{t.aboutLink}</Link>
            </div>
          </div>
          <ul className="mt-16 grid border-t border-white/25 md:grid-cols-3 md:gap-12">
            {t.promises.map((p) => (
              <li key={p.title} className="border-b border-white/25 py-7 last:border-0 md:border-0">
                <h3 className="text-xl">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-neutral-300">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-20 lg:py-32">
        <h2 className="mb-10 text-4xl sm:text-5xl">{m.nav.departments}</h2>
        <DepartmentList lang={lang} items={m.departments.items} as="h3" />
      </section>
    </>
  );
}
