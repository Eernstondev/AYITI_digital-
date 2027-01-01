import { useSyncExternalStore } from "react";
import type { Result } from "@/lib/act";
import { attachFile, findGaps, importCourse, uploadAddress } from "@/lib/actions/admin";
import { attachInstructions, homeworkAddress } from "@/lib/actions/homework";
import type { CourseFile } from "@/lib/course-file";

const decode = (base64: string) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
/** Une coupure courte ne doit pas perdre une vidéo : on essaie trois fois. */
async function insist(send: () => Promise<boolean>) {
  for (const wait of [0, 2000, 6000]) {
    if (wait) await new Promise((next) => setTimeout(next, wait));
    if (await send().catch(() => false)) return true;
  }
  return false;
}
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
      if (!(await insist(() => sendFile(id, kind, content)))) return { ok: false, error: `Le texte est enregistré, mais un fichier de « ${lesson.title} » n'est pas parti. Importez à nouveau.` };
      added++;
    }
  }
  for (const [i, id] of (saved.assignments ?? []).entries()) {
    const start = tasks[i].file;
    if (!start || gaps?.assignments[i].file) continue;
    if (!(await insist(() => sendInstructions(id, start)))) return { ok: false, error: `Le texte est enregistré, mais le fichier de « ${tasks[i].title} » n'est pas parti. Importez à nouveau.` };
    added++;
  }
  return gaps ? { ok: true, id: gaps.id, note: added ? `${added} fichier${added > 1 ? "s" : ""} manquant${added > 1 ? "s" : ""} ajouté${added > 1 ? "s" : ""}.` : "déjà en ligne et complète." } : saved;
}

type State = { step: string; message?: { text: string; bad: boolean }; notes: string[] };
const rest: State = { step: "", notes: [] };
let state = rest;
const readers = new Set<() => void>();
const set = (next: State) => { state = next; readers.forEach((read) => read()); };
const keep = (e: BeforeUnloadEvent) => e.preventDefault();

/** L'envoi vit en dehors des pages : il continue quand on change de page dans le site. */
export const useImport = () => useSyncExternalStore((read) => { readers.add(read); return () => readers.delete(read); }, () => state, () => rest);
export const clearImport = () => set(rest);

/** Importe une formation à la fois : un fichier refusé n'arrête pas les suivants. Donne la dernière formation créée. */
export async function importCourses(files: File[]): Promise<string | undefined> {
  if (state.step) return;
  // Fermer l'onglet arrête l'envoi : le navigateur demande d'abord.
  window.addEventListener("beforeunload", keep);
  const many = files.length > 1;
  const notes: string[] = [];
  let created: string | undefined;
  let good = 0;
  let error = "";
  for (const [i, file] of files.entries()) {
    const place = many ? `Formation ${i + 1} sur ${files.length}` : "Importation";
    set({ step: `${place}…`, notes });
    const sent = await send(file, (at) => set({ step: `${place}, ${at}…`, notes })).catch((): Result & { note?: string } => ({ ok: false, error: "La connexion a échoué. Importez à nouveau." }));
    if (sent.ok) good++;
    else error = sent.error;
    if (sent.ok && !sent.note) created = sent.id;
    const line = sent.ok ? sent.note : many && sent.error;
    if (line) notes.push(`${file.name} : ${line}`);
  }
  window.removeEventListener("beforeunload", keep);
  const bad = good < files.length;
  set({ step: "", notes, message: { bad, text: !bad ? `C'est fait.${created ? " Les nouvelles formations sont en brouillon." : ""}` : many ? `${good} sur ${files.length} réussies.` : error } });
  return bad && !many ? undefined : created;
}
