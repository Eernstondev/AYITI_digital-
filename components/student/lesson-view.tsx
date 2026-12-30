"use client";

import { Check, Download } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { finishLesson, openLesson } from "@/lib/actions/learning";
import type { Lang, Messages } from "@/lib/i18n";
import type { Quiz } from "@/lib/types";
import { youtubeId } from "@/lib/video";

type Props = {
  t: Messages["player"]; lang: Lang; id: string; title: string; video: string | null; pdf: string | null; quiz: Quiz[];
  done: boolean; next?: string; back: string; preview?: boolean; children: React.ReactNode;
};

export function LessonView({ t, lang, id, title, video, pdf, quiz, done, next, back, preview = false, children }: Props) {
  const [state, setState] = useState<"open" | "busy" | "done" | "error">(done ? "done" : "open");
  const [right, setRight] = useState<number[]>([]);
  const [first, setFirst] = useState<Record<number, number>>({});
  const youtube = video && youtubeId(video);

  useEffect(() => {
    if (!preview) openLesson(id).catch(() => null);
  }, [id, preview]);

  async function finish() {
    if (preview) return setState("done");
    setState("busy");
    setState((await finishLesson(id, lang, done ? [] : quiz.map((_, i) => first[i])).catch(() => false)) ? "done" : "error");
  }
  const waiting = state !== "done" && right.length < quiz.length;

  return (
    <>
      {youtube && <iframe src={`https://www.youtube-nocookie.com/embed/${youtube}`} title={title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="mb-10 aspect-video w-full bg-ink" />}
      {video && !youtube && <video controls playsInline preload="metadata" src={video} className="mb-10 aspect-video w-full bg-ink" />}
      <div className="flex max-w-[40rem] flex-col gap-[1em] font-serif text-xl leading-[1.65]">{children}</div>
      {pdf && <a href={pdf} target="_blank" rel="noreferrer" className="btn-line mt-8"><Download aria-hidden className="size-5" />{t.pdf}</a>}
      {quiz.map((question, i) => <QuizBox key={i} quiz={question} name={`${id}-${i}`} done={done} onPick={(choice) => setFirst((now) => (i in now ? now : { ...now, [i]: choice }))} onPass={() => setRight((now) => (now.includes(i) ? now : [...now, i]))} t={t} />)}
      <div className="mt-12 flex flex-wrap items-center gap-4">
        {state === "done"
          ? <><p role="status" className="flex min-h-14 items-center gap-2 pr-2 text-lg font-semibold"><Check aria-hidden className="size-6 text-brand" />{t.completed}</p>
              <Link href={next ?? back} className="btn min-h-14 text-lg">{next ? t.next : t.backToCourse}</Link></>
          : <button type="button" onClick={finish} disabled={waiting || state === "busy"} className="btn min-h-14 text-lg">{t.finish}</button>}
        {state === "done" && !done && quiz.length > 0 && <p className="w-full text-lg">{t.quizScore.replace("{n}", String(quiz.filter((q, i) => first[i] === q.answer).length)).replace("{total}", String(quiz.length))}</p>}
        {waiting && <p className="text-body">{t.quizFirst}</p>}
        {state === "error" && <p role="alert" className="bg-ink px-4 py-3 text-white">{t.notSaved}</p>}
      </div>
    </>
  );
}

function QuizBox({ quiz, name, done, onPick, onPass, t }: { quiz: Quiz; name: string; done: boolean; onPick: (choice: number) => void; onPass: () => void; t: Messages["player"] }) {
  const [picked, setPicked] = useState<number | null>(done ? quiz.answer : null);
  const right = picked === quiz.answer;
  return (
    <fieldset className="mt-10 max-w-[40rem] bg-soft p-5 sm:p-8">
      <legend className="float-left mb-5 w-full text-2xl leading-tight font-bold tracking-[-0.03em]">{quiz.question}</legend>
      <div className="clear-both flex flex-col gap-2">
        {quiz.options.map((option, i) => (
          <label key={i} className="flex min-h-14 cursor-pointer items-center gap-3 bg-white px-4 py-2 text-lg transition-colors has-checked:bg-ink has-checked:text-white">
            <input type="radio" name={name} checked={picked === i} disabled={picked !== null && right} onChange={() => { setPicked(i); onPick(i); if (i === quiz.answer) onPass(); }} className="size-5 shrink-0 accent-brand" />{option}
          </label>
        ))}
      </div>
      <p role="status" className="mt-4 min-h-7 text-lg">{picked !== null && <><strong className={right ? "" : "text-brand"}>{right ? t.right : t.wrong}</strong> {right ? quiz.explanation : t.retry}</>}</p>
    </fieldset>
  );
}
