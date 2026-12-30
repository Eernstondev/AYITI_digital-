"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAdmin } from "@/hooks/use-admin";
import { attachFile, findGaps, importCourse, uploadAddress } from "@/lib/actions/admin";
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

/** Importe une formation avec ses fichiers. Si elle est déjà en ligne ou suivie, envoie seulement les fichiers qui manquent et le dit dans `note`. */
async function send(sent: File, show: (step: string) => void): Promise<Result & { note?: string }> {
  const file = await sent.text().then((t) => JSON.parse(t) as CourseFile).catch(() => null);
  if (!file?.modules) return { ok: false, error: "Ce fichier n'est pas une formation Ayiti Digital." };
  const all = file.modules.flatMap((m) => m.lessons);
  const tasks = file.assignments ?? [];
  const gaps = await findGaps(file.slug || file.title, all.map((l) => l.title), tasks.map((a) => a.title));
  const light = { ...file, modules: file.modules.map((m) => ({ ...m, lessons: m.lessons.map(({ title, body, quiz }) => ({ title, body, quiz })) })), assignments: file.assignments?.map(({ title, instructions, project }) => ({ title, instructions, project })) };
  const saved = gaps ? { ok: true as const, id: gaps.id, lessons: gaps.lessons.map((l) => l.id), assignments: gaps.assignments.map((a) => a.id) } : await importCourse(light);
  if (!saved.ok || !saved.lessons) return saved;
  let added = 0;
  for (const [i, id] of saved.lessons.entries()) {
    const lesson = all[i];
    for (const kind of ["video", "pdf"] as const) {
      const content = lesson[kind];
      if (!content || gaps?.lessons[i][kind]) continue;
      show(`leçon ${i + 1} sur ${all.length}`);
      if (!(await sendFile(id, kind, content).catch(() => false))) return { ok: false, error: `Le texte est enregistré, mais un fichier de « ${lesson.title} » n'est pas parti. Importez à nouveau.` };
      added++;
    }
  }
  for (const [i, id] of (saved.assignments ?? []).entries()) {
    const start = tasks[i].file;
    if (!start || gaps?.assignments[i].file) continue;
    if (!(await sendInstructions(id, start).catch(() => false))) return { ok: false, error: `Le texte est enregistré, mais le fichier de « ${tasks[i].title} » n'est pas parti. Importez à nouveau.` };
    added++;
  }
  return gaps ? { ok: true, id: gaps.id, note: added ? `${added} fichier${added > 1 ? "s" : ""} manquant${added > 1 ? "s" : ""} ajouté${added > 1 ? "s" : ""}.` : "déjà en ligne et complète." } : saved;
}

export function ImportCourse({ base }: { base: string }) {
  const router = useRouter();
  const { busy, message, run } = useAdmin();
  const [step, setStep] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  // Quitter la page arrête l'envoi : on demande d'abord.
  useEffect(() => {
    if (!busy) return;
    const close = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      if (!(e.target as Element).closest("a[href]") || window.confirm("L'envoi n'est pas fini. Si vous quittez cette page, il manquera des vidéos et des PDF. Quitter quand même ?")) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("beforeunload", close);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", close);
      document.removeEventListener("click", click, true);
    };
  }, [busy]);
  // Une formation à la fois : un fichier refusé n'arrête pas les suivants.
  async function load(files: File[]) {
    const many = files.length > 1;
    const list: string[] = [];
    let created = 0;
    setNotes([]);
    const result = await run(async () => {
      let last: Result = { ok: true };
      let good = 0;
      for (const [i, file] of files.entries()) {
        const place = many ? `Formation ${i + 1} sur ${files.length}` : "Importation";
        setStep(`${place}…`);
        const sent = await send(file, (at) => setStep(`${place}, ${at}…`)).catch((): Result & { note?: string } => ({ ok: false, error: "La connexion a échoué. Importez à nouveau." }));
        if (sent.ok) good++;
        if (sent.ok && !sent.note) created++;
        const line = sent.ok ? sent.note : many && sent.error;
        if (line) list.push(`${file.name} : ${line}`);
        last = sent;
      }
      return many && good < files.length ? { ok: false, error: `${good} sur ${files.length} réussies.` } : last;
    }, "C'est fait. Les nouvelles formations sont en brouillon.");
    setStep("");
    setNotes(list);
    if (created && many) router.push(`${base}/formations?vue=brouillons`);
    else if (created && result.ok) router.push(`${base}/formations/${result.id}`);
  }
  return (
    <div className="max-w-xl">
      <label className={`btn-line ${busy ? "pointer-events-none" : ""} has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand`}>
        {busy ? step : "Importer des formations"}
        <input type="file" multiple accept="application/json,.json" disabled={busy} className="sr-only" onChange={(e) => { const files = [...(e.target.files ?? [])]; if (files.length) load(files); e.target.value = ""; }} />
      </label>
      {busy ? <p className="mt-2 text-sm text-body">Gardez cette page ouverte jusqu&apos;à la fin.</p> : message && <div className="mt-3"><Notice message={message} /></div>}
      {notes.length > 0 && <ul className="mt-3 flex flex-col gap-2 text-sm [overflow-wrap:anywhere]">{notes.map((note) => <li key={note}>{note}</li>)}</ul>}
    </div>
  );
}
