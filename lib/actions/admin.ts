"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getStaff } from "@/lib/admin";
import { CATALOG } from "@/lib/courses";
import type { Quiz } from "@/lib/types";
import { youtubeId } from "@/lib/video";

export type Result = { ok: true; id?: string } | { ok: false; error: string };
type Client = NonNullable<Awaited<ReturnType<typeof getStaff>>>["supabase"];
type Answer = { error: { code?: string; message: string } | null; data?: unknown };

const fail = (error: string): Result => ({ ok: false, error });
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const lines = (value: unknown) => text(value, 4000).split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 20);
const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const pick = <T extends string>(value: unknown, allowed: readonly T[]) => allowed.find((a) => a === value) ?? allowed[0];

const messages: Record<string, string> = { "23505": "Ce nom existe déjà.", "23514": "Une valeur n'est pas acceptée.", "42501": "Votre rôle ne permet pas cette action.", PGRST116: "Introuvable, ou votre rôle ne permet pas cette action." };

/** Vérifie le rôle, exécute, puis met à jour le site public et l'admin. */
async function act(run: (db: Client) => PromiseLike<Answer>, special: Record<string, string> = {}): Promise<Result> {
  const staff = await getStaff();
  if (!staff) return fail("Votre session est finie. Reconnectez-vous.");
  const { error, data } = await run(staff.supabase);
  if (error) {
    const known = { ...messages, ...special }[error.code ?? ""];
    if (!known) console.error("Admin", error.code, error.message);
    return fail(known ?? "Un problème est survenu. Réessayez.");
  }
  updateTag(CATALOG);
  revalidatePath("/[lang]/admin", "layout");
  return { ok: true, id: (data as { id?: string } | null)?.id };
}

// ---------- Formations

export async function createCourse(form: Record<string, string>): Promise<Result> {
  const title = text(form?.title, 140);
  const slug = slugify(title);
  if (title.length < 3 || !slug) return fail("Écrivez un nom d'au moins 3 lettres.");
  return act((db) => db.from("courses").insert({ title, slug, category_id: form.category, language: "fr", price_htg: 0 }).select("id").single());
}

export async function saveCourse(id: string, form: Record<string, string>): Promise<Result> {
  const title = text(form?.title, 140);
  const price = Number(form?.price);
  const hours = Number(String(form?.hours).replace(",", "."));
  if (title.length < 3) return fail("Écrivez un nom d'au moins 3 lettres.");
  if (!Number.isInteger(price) || price < 0 || price > 1_000_000) return fail("Le prix doit être un nombre entier de gourdes. 0 = gratuit.");
  if (price > 0 && price < 20) return fail("Le prix minimum est de 20 gourdes avec NatCash.");
  if (!(hours >= 0 && hours < 1000)) return fail("La durée doit être un nombre d'heures.");
  return act((db) => db.from("courses").update({
    title, price_htg: price, hours, category_id: form.category,
    level: pick(form.level, ["beginner", "intermediate", "advanced"]), language: pick(form.language, ["fr", "ht", "en"]),
    certification: pick(form.certification, ["progress", "exam"]), is_popular: form.popular === "on",
    summary: text(form.summary, 300), description: text(form.description, 2000), prerequisites: text(form.prerequisites, 500),
    objectives: lines(form.objectives), skills: lines(form.skills),
  }).eq("id", id).select("id").single());
}

export async function publishCourse(id: string, published: boolean): Promise<Result> {
  return act((db) => db.from("courses").update({ is_published: published === true }).eq("id", id).is("archived_at", null).select("id").single());
}

/** Une formation archivée quitte le site. Ses étudiants la gardent, et l'équipe peut la reprendre en brouillon. */
export async function archiveCourse(id: string, archived: boolean): Promise<Result> {
  const values = archived === true ? { archived_at: new Date().toISOString(), is_published: false } : { archived_at: null };
  return act((db) => db.from("courses").update(values).eq("id", id).select("id").single());
}

export async function deleteCourse(id: string): Promise<Result> {
  return act(async (db) => {
    const { data } = await db.from("modules").select("lessons(id)").eq("course_id", id);
    const removed = await db.rpc("remove_course", { p_course: id });
    // Les fichiers restent tant que des étudiants suivent la formation.
    if (removed.data === "deleted") await removeFiles(db, (data ?? []).flatMap((m) => m.lessons.map((l) => l.id)));
    return { error: removed.error };
  });
}

// ---------- Modules et leçons

type Table = { name: "modules" | "lessons"; parent: "course_id" | "module_id" };
const tables: Record<"module" | "lesson", Table> = { module: { name: "modules", parent: "course_id" }, lesson: { name: "lessons", parent: "module_id" } };

export async function addItem(kind: "module" | "lesson", parent: string, name: string): Promise<Result> {
  const { name: table, parent: key } = tables[pick(kind, ["module", "lesson"])];
  const title = text(name, 140);
  if (!title) return fail("Écrivez un nom.");
  return act(async (db) => {
    const { data } = await db.from(table).select("position").eq(key, parent).order("position", { ascending: false }).limit(1).maybeSingle();
    return db.from(table).insert({ [key]: parent, title, position: (data?.position ?? 0) + 1 }).select("id").single();
  });
}

export async function renameModule(id: string, name: string): Promise<Result> {
  const title = text(name, 140);
  if (!title) return fail("Écrivez un nom.");
  return act((db) => db.from("modules").update({ title }).eq("id", id).select("id").single());
}

export async function moveItem(kind: "module" | "lesson", id: string, step: 1 | -1): Promise<Result> {
  const { name: table, parent: key } = tables[pick(kind, ["module", "lesson"])];
  return act(async (db) => {
    const found = await db.from(table).select(key).eq("id", id).single();
    if (found.error) return found;
    const parent = (found.data as Record<string, string>)[key];
    const { data, error } = await db.from(table).select("id, title, position").eq(key, parent).order("position");
    if (error) return { error };
    const from = data.findIndex((row) => row.id === id);
    const other = data[from + (step === 1 ? 1 : -1)];
    if (!other) return { error: null };
    // Les deux places changent dans le même envoi : la base refuse deux éléments à la même place.
    return db.from(table).upsert([{ ...data[from], [key]: parent, position: other.position }, { ...other, [key]: parent, position: data[from].position }]);
  });
}

export async function deleteItem(kind: "module" | "lesson", id: string): Promise<Result> {
  const { name: table } = tables[pick(kind, ["module", "lesson"])];
  return act(async (db) => {
    const lessons = table === "lessons" ? [id] : ((await db.from("lessons").select("id").eq("module_id", id)).data ?? []).map((l) => l.id);
    const deleted = await db.from(table).delete().eq("id", id).select("id").single();
    if (!deleted.error) await removeFiles(db, lessons);
    return deleted;
  });
}

// ---------- Contenu d'une leçon

export type LessonForm = { title: string; body: string; video: string; pdf: string; quiz: Quiz[] };

/** Efface les fichiers des leçons, sauf ceux à garder. */
async function removeFiles(db: Client, lessons: string[], keep: string[] = []) {
  for (const id of lessons) {
    const { data } = await db.storage.from("lessons").list(id);
    const old = (data ?? []).map((file) => `${id}/${file.name}`).filter((path) => !keep.includes(path));
    if (old.length) await db.storage.from("lessons").remove(old);
  }
}

export async function saveLesson(id: string, form: LessonForm): Promise<Result> {
  const title = text(form?.title, 140);
  const [video, pdf] = [text(form?.video, 300), text(form?.pdf, 300)];
  if (!title) return fail("Écrivez le titre de la leçon.");
  if (video && !video.startsWith(`${id}/`) && !youtubeId(video)) return fail("Le lien de la vidéo doit être un lien YouTube.");
  if (pdf && !pdf.startsWith(`${id}/`)) return fail("Envoyez à nouveau le PDF.");

  const quiz: Quiz[] = [];
  for (const [i, q] of (Array.isArray(form.quiz) ? form.quiz : []).slice(0, 20).entries()) {
    const options = (Array.isArray(q?.options) ? q.options : []).map((o) => text(o, 200));
    const right = options[q?.answer];
    const kept = options.filter(Boolean).slice(0, 6);
    const question = text(q?.question, 300);
    if (!question || kept.length < 2 || !right) return fail(`Question ${i + 1} : écrivez la question, au moins deux réponses, et cochez la bonne.`);
    if (new Set(kept).size !== kept.length) return fail(`Question ${i + 1} : deux réponses sont identiques.`);
    quiz.push({ question, options: kept, answer: kept.indexOf(right), explanation: text(q.explanation, 500) });
  }
  return act(async (db) => {
    const renamed = await db.from("lessons").update({ title }).eq("id", id).select("id").single();
    if (renamed.error) return renamed;
    const saved = await db.from("lesson_contents").upsert({ lesson_id: id, body: text(form.body, 50_000), video_path: video || null, pdf_path: pdf || null, quiz });
    if (!saved.error) await removeFiles(db, [id], [video, pdf]);
    return saved;
  });
}

const kinds: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "application/pdf": "pdf" };

/** Adresse d'envoi à usage unique : le fichier va directement du navigateur au stockage. */
export async function uploadAddress(lesson: string, type: string): Promise<{ url: string; path: string } | null> {
  const staff = await getStaff();
  const extension = kinds[type];
  if (!staff || !extension) return null;
  const path = `${lesson}/${Date.now()}.${extension}`;
  const { data, error } = await staff.supabase.storage.from("lessons").createSignedUploadUrl(path);
  if (error) console.error("Envoi de fichier", error.message);
  return data && { url: data.signedUrl, path };
}

// ---------- Catégories

export async function addCategory(form: Record<string, string>): Promise<Result> {
  const name = names(form);
  const slug = slugify(name.fr);
  const code = slug.replace(/[^a-z]/g, "").toUpperCase().slice(0, 3);
  if (code.length < 3) return fail("Écrivez un nom d'au moins 3 lettres.");
  return act(async (db) => {
    const { data } = await db.from("categories").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
    return db.from("categories").insert({ slug, code, name, position: (data?.position ?? 0) + 1 }).select("id").single();
  });
}
const names = (form: Record<string, string>) => {
  const fr = text(form?.fr, 60);
  return { fr, ht: text(form?.ht, 60) || fr, en: text(form?.en, 60) || fr };
};

export async function saveCategory(id: string, form: Record<string, string>): Promise<Result> {
  const name = names(form);
  if (!name.fr) return fail("Écrivez le nom en français.");
  return act((db) => db.from("categories").update({ name }).eq("id", id).select("id").single());
}

export async function deleteCategory(id: string): Promise<Result> {
  return act((db) => db.from("categories").delete().eq("id", id).select("id").single(), { "23503": "Des formations sont dans cette catégorie. Déplacez-les d'abord." });
}

// ---------- Examen

const whole = (value: unknown, min: number, max: number) => { const n = Number(value); return Number.isInteger(n) && n >= min && n <= max ? n : null; };

export async function saveExam(course: string, form: Record<string, string>): Promise<Result> {
  const [count, minutes, pass] = [whole(form?.count, 5, 100), whole(form?.minutes, 5, 180), whole(form?.pass, 1, 100)];
  if (count === null) return fail("Posez entre 5 et 100 questions.");
  if (minutes === null) return fail("Donnez entre 5 et 180 minutes.");
  if (pass === null) return fail("La note pour réussir va de 1 à 100 %.");
  return act((db) => db.from("courses").update({ exam_count: count, exam_minutes: minutes, pass_percent: pass, exam_strict: form.mode === "strict" }).eq("id", course).select("id").single());
}

type ExamQuestion = { question: string; options: string[]; answer: number };

/** Nettoie une question. Rend le message à montrer quand il manque quelque chose. */
function checkQuestion(q: ExamQuestion): { question: string; options: string[]; correct_index: number } | string {
  const all = (Array.isArray(q?.options) ? q.options : []).map((o) => text(o, 200));
  const right = all[q?.answer];
  const options = all.filter(Boolean);
  const question = text(q?.question, 500);
  if (!question || options.length < 2 || !right) return "écrivez la question, au moins deux réponses, et indiquez la bonne.";
  if (options.length > 6) return "six réponses au maximum.";
  if (new Set(options).size !== options.length) return "deux réponses sont identiques.";
  return { question, options, correct_index: options.indexOf(right) };
}

export async function saveQuestion(course: string, id: string | null, q: ExamQuestion): Promise<Result> {
  const row = checkQuestion(q);
  if (typeof row === "string") return fail(`Il manque quelque chose : ${row}`);
  return act((db) => (id ? db.from("exam_questions").update(row).eq("id", id) : db.from("exam_questions").insert({ ...row, course_id: course })).select("id").single());
}

/** Questions collées : une ligne vide entre deux questions, « * » devant la bonne réponse, « - » devant les autres. */
export async function importQuestions(course: string, pasted: string): Promise<Result> {
  const blocks = text(pasted, 100_000).split(/\n\s*\n/).filter((b) => b.trim());
  if (blocks.length === 0) return fail("Collez vos questions.");
  if (blocks.length > 200) return fail("Collez 200 questions au maximum à la fois.");
  const rows: Record<string, unknown>[] = [];
  for (const [i, block] of blocks.entries()) {
    const all = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const first = all.findIndex((l) => /^[-*]\s/.test(l));
    const options = first < 0 ? [] : all.slice(first);
    const row = checkQuestion({ question: all.slice(0, first < 0 ? undefined : first).join(" "), options: options.map((o) => o.replace(/^[-*]\s+/, "")), answer: options.findIndex((o) => o.startsWith("*")) });
    if (typeof row === "string") return fail(`Question ${i + 1}, « ${all[0].slice(0, 60)} » : ${row}`);
    if (options.filter((o) => o.startsWith("*")).length > 1) return fail(`Question ${i + 1} : une seule bonne réponse.`);
    rows.push({ ...row, course_id: course });
  }
  return act((db) => db.from("exam_questions").insert(rows));
}

export async function deleteQuestion(id: string): Promise<Result> {
  return act((db) => db.from("exam_questions").delete().eq("id", id).select("id").single());
}

// ---------- Étudiants

export async function setAccess(user: string, course: string, open: boolean): Promise<Result> {
  return act((db) => db.rpc("set_access", { p_user: user, p_course: course, p_open: open === true }), { P0002: "Cette formation a été payée : elle ne peut pas être retirée." });
}

// ---------- Messages

export async function handleMessage(id: string, done: boolean): Promise<Result> {
  return act((db) => db.from("contact_messages").update({ handled_at: done === true ? new Date().toISOString() : null }).eq("id", id).select("id").single());
}

// ---------- Certificats

export async function revokeCertificate(number: string): Promise<Result> {
  return act((db) => db.rpc("revoke_certificate", { p_number: number }));
}
