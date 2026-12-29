import Link from "next/link";
import { formatDuration, formatPrice } from "@/lib/format";
import type { Lang, Messages } from "@/lib/i18n";
import type { Course } from "@/lib/types";

/** Liste de formations : toute la ligne est cliquable, sans bouton. */
export function CourseList({ courses, lang, m, as: Title = "h3" }: { courses: Course[]; lang: Lang; m: Messages; as?: "h2" | "h3" }) {
  return (
    <ul className="-mx-4">
      {courses.map((c) => (
        <li key={c.slug} className="group relative flex flex-col gap-1 rounded-md px-4 py-5 transition-colors hover:bg-soft sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
          <Title className="text-xl sm:text-2xl">
            <Link href={`/${lang}/formations/${c.slug}`} className="transition-colors group-hover:text-brand after:absolute after:inset-0">{c.title}</Link>
          </Title>
          <p className="shrink-0 text-body">{m.levels[c.level]}, {formatDuration(c.hours)}<span className="ml-6 inline-block text-ink sm:ml-0 sm:w-32 sm:text-right">{c.price === 0 ? m.course.free : formatPrice(c.price)}</span></p>
        </li>
      ))}
    </ul>
  );
}
