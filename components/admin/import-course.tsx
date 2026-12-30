"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/hooks/use-admin";
import { attachFile, importCourse, uploadAddress } from "@/lib/actions/admin";
import { attachInstructions, homeworkAddress } from "@/lib/actions/homework";
import type { Result } from "@/lib/act";
import type { CourseFile } from "@/lib/course-file";
import { Notice } from "./parts";

const decode = (base64: string) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
const types = { video: "video/mp4", pdf: "application/pdf" };

/** Envoie une vidéo ou un PDF contenu dans le fichier, puis le joint à sa leçon. */
async function sendFile(lesson: string, kind: keyof typeof types, base64: string) {
  const target = await uploadAddress(lesson, types[kind]);
  const sent = target && (await fetch(target.url, { method: "PUT", headers: { "content-type": types[kind] }, body: decode(base64) })).ok;
  return Boolean(sent && (await attachFile(lesson, kind, target.path)).ok);
}

/** Envoie le fichier de départ d'un travail pratique. */
async function sendInstructions(id: string, file: { name: string; content: string }) {
  const target = await homeworkAddress(id, file.name, true);
  const sent = target && (await fetch(target.url, { method: "PUT", headers: { "content-type": "application/octet-stream" }, body: decode(file.content) })).ok;
  return Boolean(sent && (await attachInstructions(id, target.path)).ok);
}

/** Importe une formation avec ses fichiers. */
async function send(sent: File, show: (step: string) => void): Promise<Result> {
  const file = await sent.text().then((t) => JSON.parse(t) as CourseFile).catch(() => null);
  if (!file?.modules) return { ok: false, error: "Ce fichier n'est pas une formation Ayiti Digital." };
  const all = file.modules.flatMap((m) => m.lessons);
  const light = { ...file, modules: file.modules.map((m) => ({ ...m, lessons: m.lessons.map(({ title, body, quiz }) => ({ title, body, quiz })) })), assignments: file.assignments?.map(({ title, instructions, project }) => ({ title, instructions, project })) };
  const saved = await importCourse(light);
  if (!saved.ok || !saved.lessons) return saved;
  for (const [i, id] of saved.lessons.entries()) {
    const lesson = all[i];
    for (const kind of ["video", "pdf"] as const) {
      const content = lesson[kind];
      if (!content) continue;
      show(`leçon ${i + 1} sur ${all.length}`);
      if (!(await sendFile(id, kind, content).catch(() => false))) return { ok: false, error: `Le texte est enregistré, mais un fichier de « ${lesson.title} » n'est pas parti. Importez à nouveau.` };
    }
  }
  for (const [i, id] of (saved.assignments ?? []).entries()) {
    const start = file.assignments?.[i].file;
    if (start && !(await sendInstructions(id, start).catch(() => false))) return { ok: false, error: `Le texte est enregistré, mais le fichier de « ${file.assignments![i].title} » n'est pas parti. Importez à nouveau.` };
  }
  return saved;
}

export function ImportCourse({ base }: { base: string }) {
  const router = useRouter();
  const { busy, message, run } = useAdmin();
  const [step, setStep] = useState("");
  const [failed, setFailed] = useState<string[]>([]);
  // Une formation à la fois : un fichier refusé n'arrête pas les suivants.
  async function load(files: File[]) {
    const many = files.length > 1;
    const errors: string[] = [];
    setFailed([]);
    const result = await run(async () => {
      let last: Result = { ok: true };
      for (const [i, file] of files.entries()) {
        const place = many ? `Formation ${i + 1} sur ${files.length}` : "Importation";
        setStep(`${place}…`);
        last = await send(file, (at) => setStep(`${place}, ${at}…`)).catch((): Result => ({ ok: false, error: "La connexion a échoué. Importez à nouveau." }));
        if (!last.ok) errors.push(many ? `${file.name} : ${last.error}` : last.error);
      }
      const good = files.length - errors.length;
      return errors.length ? { ok: false, error: many ? `${good} sur ${files.length} importées, en brouillon. À reprendre :` : errors[0] } : last;
    }, many ? `${files.length} formations importées, en brouillon.` : "Formation importée, en brouillon.");
    setStep("");
    if (many) {
      setFailed(errors);
      router.push(`${base}/formations?vue=brouillons`);
    } else if (result.ok) router.push(`${base}/formations/${result.id}`);
  }
  return (
    <div className="max-w-xl">
      <label className={`btn-line ${busy ? "pointer-events-none" : ""} has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand`}>
        {busy ? step : "Importer des formations"}
        <input type="file" multiple accept="application/json,.json" disabled={busy} className="sr-only" onChange={(e) => { const files = [...(e.target.files ?? [])]; if (files.length) load(files); e.target.value = ""; }} />
      </label>
      {busy ? <p className="mt-2 text-sm text-body">Gardez cette page ouverte jusqu&apos;à la fin.</p> : message && <div className="mt-3"><Notice message={message} /></div>}
      {failed.length > 0 && <ul className="mt-3 flex flex-col gap-2 text-sm [overflow-wrap:anywhere]">{failed.map((error) => <li key={error}>{error}</li>)}</ul>}
    </div>
  );
}
