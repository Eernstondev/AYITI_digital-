import Link from "next/link";
import { formatDuration, formatPrice } from "@/lib/format";
import type { Lang, Messages } from "@/lib/i18n";
import type { Course } from "@/lib/types";

/** Liste de formations : toute la ligne est cliquable, sans bouton. */
export function CourseList({ courses, lang, m, as: Title = "h3" }: { courses: Course[]; lang: Lang; m: Messages; as?: "h2" | "h3" }) {
  return (
    <ul className="flex flex-col gap-8 sm:gap-10">
      {courses.map((c) => (
        <li key={c.slug} className="group relative">
          <Title className="text-[1.65rem] leading-tight sm:text-4xl">
            <Link href={`/${lang}/formations/${c.slug}`} className="transition-colors group-hover:text-brand after:absolute after:inset-0">{c.title}</Link>
          </Title>
          <p className="mt-1.5 font-serif text-lg text-body sm:text-xl">{m.levels[c.level]}, {formatDuration(c.hours)}, <span className="font-semibold text-brand">{c.price === 0 ? m.course.free : formatPrice(c.price)}</span>{!c.ready && `, ${m.course.soon.toLowerCase()}`}</p>
        </li>
      ))}
    </ul>
  );
}
