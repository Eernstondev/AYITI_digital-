import Link from "next/link";
import { OpenCourse } from "@/components/motion/open-course";
import type { Lang, Messages } from "@/lib/i18n";
import type { Learning } from "@/lib/learning";

/** Formations de l'étudiant. Toute la carte est cliquable ; la plus récente est en rouge. */
export function LearningList({ items, lang, t }: { items: Learning[]; lang: Lang; t: Messages["space"] }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-6">
        <p className="letter">{t.empty}</p>
        <Link href={`/${lang}/formations`} className="btn">{t.browse}</Link>
      </div>
    );
  }
  return (
    <ul className="flex flex-col gap-4">
      {items.map(({ course, done, total }, i) => {
        const percent = total ? Math.round((done.length / total) * 100) : 0;
        return (
          <li key={course.id} className="arrive [animation-fill-mode:backwards]" style={{ animationDelay: `${i * 80}ms` }}>
            <OpenCourse href={`/${lang}/espace/cours/${course.slug}`}
              className={`block p-6 transition-[color,background-color,scale] active:scale-[0.98] sm:p-9 ${i === 0 ? "bg-brand text-white hover:bg-ink" : "bg-soft hover:bg-ink hover:text-white"}`}>
              <h2 className="text-[9vw] leading-none sm:text-5xl">{course.title}</h2>
              <p className="mt-4 font-serif text-xl">{total ? t.lessonsDone.replace("{done}", String(done.length)).replace("{total}", String(total)) : t.lessonsSoon}</p>
              {percent > 0 && <span aria-hidden className="mt-5 block h-1 bg-current/25"><span className="block h-full bg-current" style={{ width: `${percent}%` }} /></span>}
            </OpenCourse>
          </li>
        );
      })}
    </ul>
  );
}
