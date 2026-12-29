import { Search } from "lucide-react";
import Link from "next/link";
import { CourseList } from "@/components/courses/course-list";
import { DepartmentList } from "@/components/department-list";
import { getPopularCourses } from "@/lib/courses";
import { categories } from "@/lib/demo/taxonomy";
import { getLang, getMessages } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.home;

  return (
    <>
      <section className="lg:grid lg:min-h-[40rem] lg:grid-cols-[1.45fr_1fr]">
        <div className="flex flex-col justify-center px-6 py-16 sm:py-24 lg:py-20 lg:pr-16 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
          <h1 className="text-[2.9rem] leading-[1.02] sm:text-7xl xl:text-[5.25rem]">{t.title}</h1>
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-body sm:text-xl sm:leading-relaxed">{t.text}</p>
        </div>
        <div className="flex flex-col justify-center bg-brand px-6 py-14 text-white [&_:focus-visible]:outline-white sm:py-16 lg:pr-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] lg:pl-14">
          <form action={`/${lang}/formations`}>
            <label htmlFor="q" className="block font-head text-3xl leading-tight font-semibold tracking-[-0.01em] sm:text-4xl">{t.search}</label>
            <div className="mt-7 flex h-14 bg-white text-ink">
              <input id="q" type="search" name="q" placeholder={m.catalog.placeholder} className="min-w-0 flex-1 bg-transparent px-4 outline-offset-0 placeholder:text-body" />
              <button aria-label={m.catalog.search} className="grid w-14 shrink-0 cursor-pointer place-items-center bg-ink text-white transition-colors hover:bg-neutral-700"><Search aria-hidden className="size-5" /></button>
            </div>
          </form>
          <ul aria-label={m.catalog.category} className="mt-7 flex flex-wrap gap-x-6">
            {categories.map((c) => (
              <li key={c}><Link href={`/${lang}/formations?category=${c}`} className="inline-flex min-h-11 items-center underline decoration-white/40 underline-offset-8 transition-colors hover:decoration-white">{m.categories[c]}</Link></li>
            ))}
          </ul>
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

      <section className="bg-soft">
        <div className="wrap py-20 lg:py-32">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-4xl sm:text-5xl">{t.courses}</h2>
            <Link href={`/${lang}/formations`} className="link">{t.all}</Link>
          </div>
          <CourseList courses={getPopularCourses()} lang={lang} m={m} />
          <p className="mt-6 text-sm text-body">{m.demo.banner}</p>
        </div>
      </section>
    </>
  );
}
