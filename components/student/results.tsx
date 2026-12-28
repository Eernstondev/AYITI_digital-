"use client";

import { Check } from "lucide-react";
import { useProgress } from "@/hooks/use-progress";
import type { Messages } from "@/lib/i18n";
import type { Course } from "@/lib/types";

export function Results({ t, courses }: { t: Messages["space"]; courses: Course[] }) {
  const { progress } = useProgress();
  return courses.map((course) => (
    <section key={course.slug} className="card p-5">
      <h2 className="mb-3 text-xl">{course.title}</h2>
      <ul>
        {course.modules.flatMap((m) => m.lessons).filter((l) => l.quiz).map((lesson) => {
          const passed = progress[course.slug]?.done.includes(lesson.id);
          return (
            <li key={lesson.id} className="flex items-center justify-between gap-4 border-t border-line py-3">
              {lesson.title}
              <span className={`flex items-center gap-1.5 ${passed ? "font-semibold text-[#137a39]" : "text-body"}`}>{passed && <Check aria-hidden className="size-4" />}{passed ? t.passed : t.todo}</span>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}
