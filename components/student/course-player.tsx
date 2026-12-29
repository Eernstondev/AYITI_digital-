"use client";

import { Check, Download } from "lucide-react";
import { useState } from "react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { percentDone, useProgress } from "@/hooks/use-progress";
import type { Messages } from "@/lib/i18n";
import type { Course, Quiz } from "@/lib/types";

export function CoursePlayer({ course, t }: { course: Course; t: Messages["player"] }) {
  const { progress, save } = useProgress();
  const lessons = course.modules.flatMap((m) => m.lessons);
  const state = progress[course.slug] ?? { done: [], last: lessons[0].id };
  const index = Math.max(0, lessons.findIndex((l) => l.id === state.last));
  const lesson = lessons[index];
  const next = lessons[index + 1];
  const isDone = state.done.includes(lesson.id);
  const percent = percentDone(course, progress);

  const open = (last: string) => { save(course.slug, { ...state, last }); window.scrollTo({ top: 0 }); };
  const finish = () => save(course.slug, { ...state, done: [...new Set([...state.done, lesson.id])] });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
      <article className="card flex min-w-0 flex-col gap-6 p-5 sm:p-8">
        <header><p className="text-body">{t.lesson} {index + 1} / {lessons.length}</p><h1 className="text-3xl">{lesson.title}</h1></header>
        {lesson.video && <video key={lesson.id} controls preload="none" src={lesson.video} className="aspect-video w-full bg-ink" />}
        <div className="flex flex-col gap-4 text-lg leading-relaxed">{lesson.text?.map((p) => <p key={p}>{p}</p>)}</div>
        {lesson.pdf && <a href={lesson.pdf} download className="btn-line self-start"><Download aria-hidden className="size-5" />{t.pdf}</a>}
        {lesson.quiz && <QuizBox key={lesson.id} quiz={lesson.quiz} done={isDone} onPass={finish} t={t} />}
        <footer className="flex flex-wrap gap-3 border-t border-line pt-6">
          {isDone
            ? <p role="status" className="flex min-h-11 items-center gap-2 font-semibold text-[#137a39]"><Check aria-hidden className="size-5" />{t.completed}</p>
            : <button type="button" onClick={finish} disabled={Boolean(lesson.quiz)} className="btn">{t.finish}</button>}
          {next && <button type="button" onClick={() => open(next.id)} className={isDone ? "btn" : "btn-line"}>{t.next}</button>}
        </footer>
      </article>
      <aside className="flex flex-col gap-4">
        <h2 className="text-lg">{course.title}</h2>
        <ProgressBar value={percent} label={course.title} />
        {course.modules.map((mod) => (
          <section key={mod.title}>
            <h3 className="mb-2 text-sm text-body">{mod.title}</h3>
            <ol className="card overflow-hidden">
              {mod.lessons.map((l) => (
                <li key={l.id} className="border-b border-line last:border-0">
                  <button type="button" aria-current={l.id === lesson.id ? "step" : undefined} onClick={() => open(l.id)} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 py-2 text-left hover:bg-soft aria-[current=step]:font-semibold aria-[current=step]:text-brand">
                    {l.title}{state.done.includes(l.id) && <Check aria-label={t.completed} className="size-4 shrink-0 text-ok" />}
                  </button>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <p className="text-sm text-body">{t.saved}</p>
      </aside>
    </div>
  );
}

function QuizBox({ quiz, done, onPass, t }: { quiz: Quiz; done: boolean; onPass: () => void; t: Messages["player"] }) {
  const [picked, setPicked] = useState<number | null>(done ? quiz.answer : null);
  const right = picked === quiz.answer;
  return (
    <fieldset className="rounded-md bg-soft p-5">
      <legend className="float-left mb-4 w-full font-head text-lg font-bold">{quiz.question}</legend>
      <div className="clear-both flex flex-col gap-2">
        {quiz.options.map((option, i) => (
          <label key={option} className="flex min-h-12 cursor-pointer items-center gap-3 border border-line bg-white px-4 has-checked:border-brand">
            <input type="radio" name="quiz" checked={picked === i} disabled={done} onChange={() => { setPicked(i); if (i === quiz.answer) onPass(); }} className="size-5 accent-brand" />{option}
          </label>
        ))}
      </div>
      <p role="status" className="mt-4 min-h-7">{picked !== null && <><strong>{right ? t.right : t.wrong}</strong> {right ? quiz.explanation : t.retry}</>}</p>
    </fieldset>
  );
}
