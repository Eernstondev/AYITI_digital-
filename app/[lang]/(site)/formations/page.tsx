import Link from "next/link";
import { CatalogFilters } from "@/components/courses/catalog-filters";
import { CourseList } from "@/components/courses/course-list";
import { findCourses, readFilters } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";

export default async function CatalogPage({ params, searchParams }: PageProps<"/[lang]/formations">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.catalog;
  const filters = readFilters(await searchParams);
  const { courses, total, page, pages } = findCourses(filters);
  const pageHref = (n: number) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
    query.set("page", String(n));
    return `/${lang}/formations?${query}`;
  };

  return (
    <>
    <div className="bg-soft">
      <div className="wrap py-16 lg:py-20">
      <h1 className="title mb-10">{t.title}</h1>
      <CatalogFilters filters={filters} t={t} categories={m.categories} levels={m.levels} languages={m.languages} />
      </div>
    </div>
    <div className="wrap pb-28">
      <p role="status" className="mt-10 mb-4 text-body">{total} {total > 1 ? t.results : t.result}</p>
      {total === 0 ? (
        <p className="border-t border-line py-8 text-lg">{t.empty} <Link href={`/${lang}/formations`} className="link">{t.clear}</Link></p>
      ) : (
        <CourseList courses={courses} lang={lang} m={m} as="h2" />
      )}
      {pages > 1 && (
        <nav aria-label={t.pagination} className="mt-8 flex gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={pageHref(n)} aria-current={n === page ? "page" : undefined}
              className="grid size-11 place-items-center rounded-md text-body hover:text-brand aria-[current=page]:bg-brand aria-[current=page]:text-white">{n}</Link>
          ))}
        </nav>
      )}
      <p className="mt-8 text-sm text-body">{m.demo.banner}</p>
    </div>
    </>
  );
}
