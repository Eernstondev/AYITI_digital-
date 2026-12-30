import { ArrowLeft, Check, Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang, Messages } from "@/lib/i18n";
import type { Learning } from "@/lib/learning";
import { ClaimCertificate } from "./claim-certificate";

/** Première page d'une formation : toutes ses leçons, module par module. */
export function CourseOutline({ item, examReady, lang, t, exam, work, grade }: { grade?: ReactNode; item: Learning; examReady: boolean; lang: Lang; t: Messages["space"]; exam: Messages["exam"]; work: Messages["homework"] }) {
  const { course, done, total, complete, certificate, resume, homework, closed } = item;
  const modules = course.modules.filter((m) => m.lessons.length > 0);
  const base = `/${lang}/espace/cours/${course.slug}`;
  const order = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const finale = "mt-14 block w-full cursor-pointer bg-ink p-6 text-left text-white transition-colors hover:bg-brand sm:p-10";
  const link = (href: string, label: string, text: string) => (
    <Link href={href} className={finale}><span className="block font-serif text-xl">{label}</span><span className="mt-2 block text-[9vw] leading-none font-bold tracking-[-0.045em] sm:text-6xl">{text}</span></Link>
  );
  // Ce qui attend l'étudiant après les leçons : l'examen, puis le certificat.
  const finish = () => {
    if (certificate) return link(`/${lang}/certificat/${certificate}`, exam.earned, exam.seeCertificate);
    const text = course.grading ? exam.opensAfterAll : course.certification === "exam" ? exam.opensAfter : exam.certificateAfter;
    if (total > 0 && done.length === order.length && !complete) return <p className="letter mt-14">{work.missing}</p>;
    if (!complete) return <p className="letter mt-14">{done.length === total ? exam.lessonsMissing : text}</p>;
    if (course.certification === "progress") return <ClaimCertificate course={course.id} lang={lang} t={exam} className={finale} />;
    return examReady ? link(`${base}/examen`, exam.allDone, exam.take) : <p className="letter mt-14">{exam.preparing}</p>;
  };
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
        {modules.length === 0 && <p className="letter">{t.programmeSoon}</p>}
        {modules.map((mod, place) => (
          <section key={mod.id} className="mb-12 last:mb-0">
            <h2 className="mb-4 text-2xl sm:text-3xl">{mod.title}</h2>
            {closed.includes(mod.id) && <p className="mb-4 flex items-center gap-2.5 text-lg"><Lock aria-hidden className="size-5 shrink-0 text-brand" />{t.locked.replace("{module}", modules[place - 1]?.title ?? "")}</p>}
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
                    {lesson.ready && !closed.includes(mod.id)
                      ? <Link href={`${base}/${lesson.id}`} className={`${row} group bg-soft transition-colors hover:bg-ink hover:text-white active:bg-ink active:text-white`}>{content}</Link>
                      : <p className={`${row} bg-soft text-body`}>{content}</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        {homework.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-2xl sm:text-3xl">{work.title}</h2>
            <ul className="flex flex-col gap-2">
              {homework.map((h) => (
                <li key={h.id}>
                  <Link href={`${base}/devoirs/${h.id}`} className="group flex min-h-16 flex-wrap items-center justify-between gap-x-6 bg-soft px-5 py-3 text-lg transition-colors hover:bg-ink hover:text-white active:bg-ink active:text-white">
                    <span className="min-w-0 font-medium">{h.title}</span>
                    <span className={h.status === "redo" || !h.status ? "text-brand group-hover:text-white" : ""}>{h.status ? work[h.status] : h.required ? work.required : work.optional}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {grade}
        {total > 0 && finish()}
      </div>
    </>
  );
}
