"use client";

import Link from "next/link";
import { ProgressBar } from "@/components/ui/progress-bar";
import { percentDone, useProgress } from "@/hooks/use-progress";
import type { Lang, Messages } from "@/lib/i18n";
import type { Course } from "@/lib/types";

export function MyCourses({ lang, t, courses }: { lang: Lang; t: Messages["space"]; courses: Course[] }) {
  const { progress } = useProgress();
  return (
    <ul className="flex flex-col gap-4">
      {courses.map((course) => {
        const percent = percentDone(course, progress);
        return (
          <li key={course.slug} className="card flex flex-col gap-5 p-6 sm:p-8">
            <h2 className="text-2xl">{course.title}</h2>
            <div className="flex flex-col gap-2"><span className="text-body">{percent} % {t.done}</span><ProgressBar value={percent} label={course.title} /></div>
            <Link href={`/${lang}/espace/cours/${course.slug}`} className="btn self-start">{percent === 0 ? t.start : percent === 100 ? t.review : t.resume}</Link>
          </li>
        );
      })}
    </ul>
  );
}
