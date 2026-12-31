import Link from "next/link";
import { CatalogFilters } from "@/components/courses/catalog-filters";
import { CourseList } from "@/components/courses/course-list";
import { findCourses, getCategories, readFilters } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";

export default async function CatalogPage({ params, searchParams }: PageProps<"/[lang]/formations">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.catalog;
  const filters = readFilters(await searchParams);
  const [{ courses, total, page, pages }, categories] = await Promise.all([findCourses(filters), getCategories()]);
  const pageHref = (n: number) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
    query.set("page", String(n));
    return `/${lang}/formations?${query}`;
  };

  return (
    <>
    <h1 className="wrap title pt-10 sm:pt-20">{t.title}</h1>
    <CatalogFilters filters={filters} t={t} example={m.home.examples[0]} categories={categories.map((c) => [c.slug, c.name[lang] ?? c.name.fr])} levels={m.levels} languages={m.languages} />
    <div className="inset pb-20 sm:pb-28">
      <p className="mt-12 font-serif text-xl sm:mt-16"><Link href={`/${lang}/parcours`} className="link">{m.paths.link}</Link></p>
      <p role="status" className="mt-6 mb-8 font-serif text-xl text-body">{total} {total > 1 ? t.results : t.result}</p>
      {total === 0 ? (
        <p className="letter">{t.empty} <Link href={`/${lang}/formations`} className="link">{t.clear}</Link></p>
      ) : (
        <CourseList courses={courses} lang={lang} m={m} as="h2" />
      )}
      {pages > 1 && (
        <nav aria-label={t.pagination} className="mt-12 flex gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={pageHref(n)} aria-current={n === page ? "page" : undefined}
              className="grid size-11 place-items-center text-lg text-body hover:text-brand aria-[current=page]:bg-brand aria-[current=page]:text-white">{n}</Link>
          ))}
        </nav>
      )}
    </div>
    </>
  );
}
