import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import type { Lang, Messages } from "@/lib/i18n";
import type { Learning } from "@/lib/learning";

/** Première page d'une formation : toutes ses leçons, module par module. */
export function CourseOutline({ item, lang, t }: { item: Learning; lang: Lang; t: Messages["space"] }) {
  const { course, done, total, resume } = item;
  const base = `/${lang}/espace/cours/${course.slug}`;
  const order = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  return (
    <>
      <header className="bg-brand px-5 pt-4 pb-9 text-white sm:pt-8 sm:pb-14 lg:px-10 [&_:focus-visible]:outline-white">
        <Link href={`/${lang}/espace`} className="inline-flex min-h-11 items-center gap-2 hover:underline"><ArrowLeft aria-hidden className="size-5" />{t.courses}</Link>
        <h1 className="mt-8 text-[12vw] leading-[0.98] tracking-[-0.05em] [overflow-wrap:anywhere] sm:mt-14 sm:text-[clamp(3.4rem,7vw,6rem)]">{course.title}</h1>
        <p className="mt-5 font-serif text-xl sm:text-2xl">{total ? t.lessonsDone.replace("{done}", String(done.length)).replace("{total}", String(total)) : t.lessonsSoon}</p>
        {resume && (
          <Link href={`${base}/${resume.id}`} className="mt-7 inline-flex min-h-14 items-center bg-white px-8 text-lg font-medium text-ink transition-colors hover:bg-ink hover:text-white">
            {done.length === 0 ? t.start : done.length === total ? t.review : t.resume}
          </Link>
        )}
      </header>
      <div className="space">
        {course.modules.length === 0 && <p className="letter">{t.programmeSoon}</p>}
        {course.modules.map((mod) => (
          <section key={mod.id} className="mb-12 last:mb-0">
            <h2 className="mb-4 text-2xl sm:text-3xl">{mod.title}</h2>
            <ol className="flex flex-col gap-2">
              {mod.lessons.map((lesson) => {
                const index = order.indexOf(lesson.id);
                const row = "flex min-h-16 items-center gap-4 px-5 py-3 text-lg";
                const content = (
                  <>
                    <span className="w-6 shrink-0 text-body group-hover:text-white">{index + 1}</span>
                    <span className="min-w-0 flex-1 font-medium">{lesson.title}</span>
                    {done.includes(lesson.id) && <Check aria-label={t.done} className="size-6 shrink-0 text-brand group-hover:text-white" />}
                    {!lesson.ready && <span className="shrink-0 text-base">{t.soon}</span>}
                  </>
                );
                return (
                  <li key={lesson.id} className="arrive [animation-fill-mode:backwards]" style={{ animationDelay: `${300 + Math.min(index, 10) * 60}ms` }}>
                    {lesson.ready
                      ? <Link href={`${base}/${lesson.id}`} className={`${row} group bg-soft transition-colors hover:bg-ink hover:text-white active:bg-ink active:text-white`}>{content}</Link>
                      : <p className={`${row} bg-soft text-body`}>{content}</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
