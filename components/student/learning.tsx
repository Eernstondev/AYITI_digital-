import Link from "next/link";
import { getEnrolledCourses } from "@/lib/courses";
import { formatPrice } from "@/lib/format";
import type { Lang, Messages } from "@/lib/i18n";
import type { Learning } from "@/lib/learning";
import { MyCourses } from "./my-courses";

/** Formations de l'étudiant : celles à venir en rouge, puis celles qu'il peut déjà suivre. */
export function LearningList({ items, lang, t }: { items: Learning[]; lang: Lang; t: Messages["space"] }) {
  const readable = getEnrolledCourses();
  const soon = items.filter(({ course }) => !readable.includes(course));
  const open = items.filter(({ course }) => readable.includes(course));
  if (items.length === 0) {
    return (
      <div className="card flex flex-col items-start gap-5 p-6 sm:p-8">
        <p className="font-serif text-xl">{t.empty}</p>
        <Link href={`/${lang}/formations`} className="btn">{t.browse}</Link>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {soon.map(({ course, receipt }) => (
        <section key={course.slug} className="flex flex-col items-start gap-3 bg-brand p-6 text-white sm:p-8 [&_:focus-visible]:outline-white">
          <h2 className="text-3xl leading-tight sm:text-5xl">{course.title}</h2>
          {receipt && <p>{t.paidOn.replace("{amount}", formatPrice(receipt.amount)).replace("{date}", new Date(receipt.date).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "America/Port-au-Prince" }))}</p>}
          <p className="font-serif text-xl">{t.lessonsSoon}</p>
          <Link href={`/${lang}/formations/${course.slug}`} className="mt-2 inline-flex min-h-12 items-center bg-white px-6 font-medium text-ink transition-colors hover:bg-ink hover:text-white">{t.seeCourse}</Link>
        </section>
      ))}
      {open.length > 0 && <MyCourses lang={lang} t={t} courses={open.map(({ course }) => course)} />}
    </div>
  );
}
