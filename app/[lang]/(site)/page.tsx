import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CourseList } from "@/components/courses/course-list";
import { DepartmentList } from "@/components/department-list";
import { getPopularCourses } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";
import { site } from "@/lib/site";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.home;

  return (
    <>
      <section className="mb-24 bg-sky lg:mb-32">
        <div className="wrap py-20 sm:py-28 lg:py-36">
        <h1 className="max-w-4xl text-[2.6rem] leading-[1.08] sm:text-6xl lg:text-[4.75rem]">{t.title}</h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-body sm:text-xl">{t.text}</p>
        <form action={`/${lang}/formations`} className="mt-10 flex h-16 max-w-xl items-center rounded-md bg-white pr-2 pl-4 sm:pl-5">
          <input type="search" name="q" aria-label={t.search} placeholder={t.search} className="h-full min-w-0 flex-1 bg-transparent outline-none sm:text-lg placeholder:text-body" />
          <button aria-label={m.catalog.search} className="grid size-12 shrink-0 cursor-pointer place-items-center rounded bg-blue text-white transition-colors hover:bg-navy"><Search aria-hidden className="size-5" strokeWidth={1.75} /></button>
        </form>
        </div>
      </section>

      {site.heroImage && (
        <div className="wrap pb-28"><div className="relative aspect-[16/9]"><Image src={site.heroImage} alt={t.photoAlt} fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" /></div></div>
      )}

      <section className="wrap pb-24 lg:pb-32">
        <h2 className="mb-10 text-3xl sm:text-4xl">{m.nav.departments}</h2>
        <DepartmentList lang={lang} items={m.departments.items} as="h3" />
      </section>

      <section className="wrap pb-28 lg:pb-36">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl">{t.courses}</h2>
          <Link href={`/${lang}/formations`} className="link">{t.all}</Link>
        </div>
        <CourseList courses={getPopularCourses()} lang={lang} m={m} />
        <p className="mt-6 text-sm text-body">{m.demo.banner}</p>
      </section>
    </>
  );
}
