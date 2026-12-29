"use client";

import { type FormEvent, useState } from "react";
import { FileInput } from "@/components/admin/file-input";
import { homeworkAddress, submitHomework } from "@/lib/actions/homework";
import { HOMEWORK_FILES } from "@/lib/homework";
import type { Messages } from "@/lib/i18n";

type Props = { id: string; t: Messages["homework"]; body: string; file: { path: string; name: string } | null; again: boolean };

export function HomeworkForm({ id, t, again, ...saved }: Props) {
  const [file, setFile] = useState(saved.file);
  const [body, setBody] = useState(saved.body);
  const [state, setState] = useState<"rest" | "busy" | "error">("rest");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setState((await submitHomework(id, body, file).catch(() => false)) ? "rest" : "error");
  }
  return (
    <form onSubmit={submit} className="mt-12 flex max-w-[44rem] flex-col items-start gap-5">
      <h2 className="text-3xl">{again ? t.change : t.yourWork}</h2>
      <label className="flex w-full flex-col gap-2 font-medium">{t.answer}<textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} maxLength={20000} className="field h-auto py-3 text-lg font-normal field-sizing-content" /></label>
      {file
        ? <p className="flex flex-wrap items-center gap-x-4 [overflow-wrap:anywhere]"><strong>{file.name}</strong><button type="button" onClick={() => setFile(null)} className="link min-h-11 cursor-pointer">{t.removeFile}</button></p>
        : <FileInput address={(sent) => homeworkAddress(id, sent.name, false)} label={t.addFile} accept={HOMEWORK_FILES} t={t} onSent={(path, name) => setFile({ path, name })} />}
      <button disabled={state === "busy" || (!body.trim() && !file)} className="btn min-h-14 text-lg">{t.send}</button>
      {state === "error" && <p role="alert" className="bg-ink px-4 py-3 text-white">{t.notSent}</p>}
    </form>
  );
}
