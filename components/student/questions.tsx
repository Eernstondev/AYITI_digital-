"use client";

import { type FormEvent, useState } from "react";
import { askQuestion } from "@/lib/actions/questions";
import type { Messages } from "@/lib/i18n";
import type { Question } from "@/lib/learning";

export function Questions({ lesson, list, t }: { lesson: string; list: Question[]; t: Messages["questions"] }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"rest" | "busy" | "ok" | "limit" | "error">("rest");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const result = await askQuestion(lesson, text).catch(() => "error" as const);
    if (result === "ok") setText("");
    setState(result);
  }
  return (
    <section className="mt-20 max-w-[40rem]">
      <span aria-hidden className="mark" />
      <h2 className="mt-8 text-3xl sm:text-4xl">{t.title}</h2>
      <p className="mt-3 text-lg text-body">{t.text}</p>
      <form onSubmit={submit} className="mt-6 flex flex-col items-start gap-4">
        <label className="flex w-full flex-col gap-2 font-medium">{t.label}<textarea value={text} onChange={(e) => { setText(e.target.value); if (state !== "busy") setState("rest"); }} required minLength={5} maxLength={2000} rows={3} className="field h-auto py-3 text-lg font-normal field-sizing-content" /></label>
        <button disabled={state === "busy" || text.trim().length < 5} className="btn min-h-14 text-lg">{t.send}</button>
        <p role="status" className={state === "limit" || state === "error" ? "bg-ink px-4 py-3 text-white" : "text-lg font-medium empty:hidden"}>{state !== "rest" && state !== "busy" && t[state]}</p>
      </form>
      {list.length > 0 && (
        <ul className="mt-8 flex flex-col gap-3">
          {list.map((q) => (
            <li key={q.id} className="bg-soft p-5 sm:p-7">
              <p className="text-body">{q.mine ? t.mine : t.other}</p>
              <p className="mt-1 text-xl font-semibold whitespace-pre-line [overflow-wrap:anywhere]">{q.question}</p>
              {q.answer
                ? <div className="mt-5 border-t border-line pt-4"><p className="font-semibold text-brand">{t.answer}</p><p className="mt-1 font-serif text-xl leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{q.answer}</p></div>
                : <p className="mt-4 text-brand">{t.waiting}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
