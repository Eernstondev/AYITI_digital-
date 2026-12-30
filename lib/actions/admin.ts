"use server";

import { act, fail, lines, pick, type Result, slugify, text, whole } from "@/lib/act";
import { type CourseFile, NEW_INSTRUCTOR } from "@/lib/course-file";
import { type Client, getTeam, type Role } from "@/lib/admin";
import { gradeParts, type Quiz } from "@/lib/types";
import { youtubeId } from "@/lib/video";

// ---------- Formations

export async function createCourse(form: Record<string, string>): Promise<Result> {
  const title = text(form?.title, 140);
  const slug = slugify(title);
  if (title.length < 3 || !slug) return fail("Écrivez un nom d'au moins 3 lettres.");
  return act((db) => db.from("courses").insert({ title, slug, category_id: form.category, language: "fr", price_htg: 0 }).select("id").single());
}

/** Ce que l'équipe et le formateur peuvent écrire. Rend le message à montrer quand une valeur manque. */
function describe(form: Record<string, string>) {
  const title = text(form?.title, 140);
  const hours = Number(String(form?.hours).replace(",", "."));
  if (title.length < 3) return "Écrivez un nom d'au moins 3 lettres.";
  if (!(hours >= 0 && hours < 1000)) return "La durée doit être un nombre d'heures.";
  return {
    title, hours, level: pick(form.level, ["beginner", "intermediate", "advanced"]), language: pick(form.language, ["fr", "ht", "en"]),
    summary: text(form.summary, 300), description: text(form.description, 2000), prerequisites: text(form.prerequisites, 500),
    objectives: lines(form.objectives), skills: lines(form.skills),
  };
}

export async function saveCourse(id: string, form: Record<string, string>): Promise<Result> {
  const course = describe(form);
  if (typeof course === "string") return fail(course);
  const price = Number(form?.price);
  if (!Number.isInteger(price) || price < 0 || price > 1_000_000) return fail("Le prix doit être un nombre entier de gourdes. 0 = gratuit.");
  if (price > 0 && price < 20) return fail("Le prix minimum est de 20 gourdes avec NatCash.");
  const name = text(form.instructorName, 120);
  if (form.instructor === NEW_INSTRUCTOR && name.length < 2) return fail("Écrivez le nom du formateur.");
  return act(async (db) => {
    let instructor: string | null = form.instructor || null;
    if (instructor === NEW_INSTRUCTOR) {
      // Le même nom n'est pas créé deux fois. Un nom écrit ne donne jamais accès au compte d'un homonyme.
      const known = await db.from("instructors").select("id").eq("name", name).is("user_id", null).limit(1).maybeSingle();
      const found = known.data ? known : await db.from("instructors").insert({ name }).select("id").single();
      if (found.error) return found;
      instructor = found.data!.id as string;
    }
    return db.from("courses").update({
      ...course, price_htg: price, category_id: form.category, instructor_id: instructor,
      certification: pick(form.certification, ["progress", "exam"]), is_popular: form.popular === "on",
    }).eq("id", id).select("id").single();
  });
}

export async function publishCourse(id: string, published: boolean): Promise<Result> {
  return act((db) => db.from("courses").update({ is_published: published === true, submitted_at: null }).eq("id", id).is("archived_at", null).select("id").single());
}

// Le formateur : ses cours seulement, sans le prix ni la publication.

export async function createMyCourse(form: Record<string, string>): Promise<Result> {
  const title = text(form?.title, 140);
  const slug = slugify(title);
  if (title.length < 3 || !slug) return fail("Écrivez un nom d'au moins 3 lettres.");
  return act(async (db) => {
    const { data, error } = await db.rpc("create_my_course", { p_title: title, p_slug: slug, p_category: form.category });
    return { error, data: { id: data } };
  });
}

export async function saveMyCourse(id: string, form: Record<string, string>): Promise<Result> {
  const course = describe(form);
  if (typeof course === "string") return fail(course);
  return act((db) => db.rpc("save_my_course", { p_course: id, ...Object.fromEntries(Object.entries(course).map(([key, value]) => [`p_${key}`, value])) }));
}

export async function submitCourse(id: string): Promise<Result> {
  return act((db) => db.rpc("submit_course", { p_course: id }));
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

/** Nettoie l'exercice d'une leçon. Rend le message à montrer quand il manque quelque chose. */
function checkQuiz(list: unknown): Quiz[] | string {
  const quiz: Quiz[] = [];
  for (const [i, q] of (Array.isArray(list) ? list as Quiz[] : []).slice(0, 20).entries()) {
    const options = (Array.isArray(q?.options) ? q.options : []).map((o) => text(o, 200));
    const right = options[q?.answer];
    const kept = options.filter(Boolean).slice(0, 6);
    const question = text(q?.question, 300);
    if (!question || kept.length < 2 || !right) return `Question ${i + 1} : écrivez la question, au moins deux réponses, et cochez la bonne.`;
    if (new Set(kept).size !== kept.length) return `Question ${i + 1} : deux réponses sont identiques.`;
    quiz.push({ question, options: kept, answer: kept.indexOf(right), explanation: text(q.explanation, 500) });
  }
  return quiz;
}

export async function saveLesson(id: string, form: LessonForm): Promise<Result> {
  const title = text(form?.title, 140);
  const [video, pdf] = [text(form?.video, 300), text(form?.pdf, 300)];
  if (!title) return fail("Écrivez le titre de la leçon.");
  if (video && !video.startsWith(`${id}/`) && !youtubeId(video)) return fail("Le lien de la vidéo doit être un lien YouTube.");
  if (pdf && !pdf.startsWith(`${id}/`)) return fail("Envoyez à nouveau le PDF.");

  const quiz = checkQuiz(form.quiz);
  if (typeof quiz === "string") return fail(quiz);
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
  const staff = await getTeam();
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

export async function saveExam(course: string, form: Record<string, string>): Promise<Result> {
  const [count, minutes, pass] = [whole(form?.count, 5, 100), whole(form?.minutes, 5, 180), whole(form?.pass, 1, 100)];
  if (count === null) return fail("Posez entre 5 et 100 questions.");
  if (minutes === null) return fail("Donnez entre 5 et 180 minutes.");
  if (pass === null) return fail("La note pour réussir va de 1 à 100 %.");
  return act((db) => db.rpc("save_exam", { p_course: course, p_count: count, p_minutes: minutes, p_pass: pass, p_strict: form.mode === "strict" }));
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

// ---------- Importer une formation

/** Crée la formation en brouillon, ou remplace celle de la même adresse si elle n'est pas en ligne et que personne ne la suit. Rend les leçons dans l'ordre, pour y joindre les fichiers. */
export async function importCourse(file: CourseFile): Promise<Result & { lessons?: string[]; assignments?: string[] }> {
  const course = describe({ ...file, hours: String(file?.hours), objectives: (file?.objectives ?? []).join("\n"), skills: (file?.skills ?? []).join("\n") } as unknown as Record<string, string>);
  if (typeof course === "string") return fail(course);
  const slug = slugify(text(file.slug, 80) || course.title);
  const modules = Array.isArray(file.modules) ? file.modules : [];
  const exercises = modules.flatMap((m) => m.lessons.map((l) => ({ title: l.title, quiz: checkQuiz(l.quiz) })));
  const wrong = exercises.find(({ quiz }) => typeof quiz === "string");
  if (!exercises.length || wrong) return fail(wrong ? `${wrong.title}. ${wrong.quiz}` : "Ce fichier n'a pas de leçon.");
  const questions = (file.exam?.questions ?? []).map(checkQuestion);
  if (questions.some((q) => typeof q === "string")) return fail("Une question d'examen est incomplète.");

  const tasks = (Array.isArray(file.assignments) ? file.assignments : []).map((a) => ({ title: text(a.title, 140), instructions: text(a.instructions, 20_000), kind: a.project ? "project" : "exercise", is_required: true }));
  const grading = file.grading ? Object.fromEntries(gradeParts.map((part) => [part, whole(file.grading![part], 0, 100) ?? 0])) : null;
  if (grading && Object.values(grading).reduce((a, b) => a + b, 0) !== 100) return fail("Le total du barème doit faire 100 %.");

  const lessons: string[] = [];
  const assignments: string[] = [];
  const result = await act(async (db) => {
    const { data: category } = await db.from("categories").select("id").eq("slug", text(file.category, 80)).maybeSingle();
    if (!category) return { error: { code: "NO_CATEGORY", message: "" } };
    const found = await db.from("courses").select("id, is_published, enrollments(count)").eq("slug", slug).maybeSingle();
    if ((found.data?.enrollments[0]?.count ?? 0) > 0) return { error: { code: "IN_USE", message: "" } };
    if (found.data?.is_published) return { error: { code: "ONLINE", message: "" } };
    const exam = file.exam && { exam_count: file.exam.count, exam_minutes: file.exam.minutes, pass_percent: file.exam.pass };
    const values = { ...course, ...exam, slug, category_id: category.id, certification: file.exam ? "exam" : "progress", grading, is_published: false };
    const saved = await (found.data ? db.from("courses").update(values).eq("id", found.data.id) : db.from("courses").insert({ ...values, price_htg: 0 })).select("id").single();
    if (saved.error) return saved;
    const id = saved.data.id as string;

    // Personne ne suit la formation : le programme est refait en entier.
    const old = await db.from("modules").select("lessons(id)").eq("course_id", id);
    const emptied = await db.from("modules").delete().eq("course_id", id);
    if (old.error || emptied.error) return { error: old.error ?? emptied.error };
    await removeFiles(db, old.data.flatMap((m) => m.lessons.map((l) => l.id as string)));
    const added = await db.from("modules").insert(modules.map((m, i) => ({ course_id: id, title: text(m.title, 140), position: i + 1 }))).select("id, position");
    if (added.error) return added;
    const rows = modules.flatMap((m, i) => m.lessons.map((l, k) => ({ module_id: added.data.find((a) => a.position === i + 1)!.id as string, title: text(l.title, 140), position: k + 1 })));
    const placed = await db.from("lessons").insert(rows).select("id, module_id, position");
    if (placed.error) return placed;
    lessons.push(...rows.map((r) => placed.data.find((l) => l.module_id === r.module_id && l.position === r.position)!.id as string));
    const contents = await db.from("lesson_contents").insert(modules.flatMap((m) => m.lessons).map((l, i) => ({ lesson_id: lessons[i], body: text(l.body, 50_000), quiz: exercises[i].quiz })));
    if (contents.error) return contents;
    const removed = await db.from("assignments").delete().eq("course_id", id);
    if (removed.error) return removed;
    for (const task of tasks) {
      const made = await db.from("assignments").insert({ ...task, course_id: id }).select("id").single();
      if (made.error) return made;
      assignments.push(made.data.id as string);
    }
    const cleared = await db.from("exam_questions").delete().eq("course_id", id);
    if (cleared.error || !questions.length) return { error: cleared.error, data: { id } };
    const asked = await db.from("exam_questions").insert(questions.map((q) => ({ ...(q as Exclude<typeof q, string>), course_id: id })));
    return { error: asked.error, data: { id } };
  }, { NO_CATEGORY: "La catégorie de ce fichier n'existe pas sur le site.", IN_USE: "Des étudiants suivent déjà cette formation : elle ne peut plus être remplacée. Changez son nom d'abord.", ONLINE: "Cette formation est en ligne avec un autre programme. Retirez-la du site d'abord si vous voulez la remplacer." });
  return { ...result, lessons, assignments };
}

export type Gaps = { id: string; lessons: { id: string; video: boolean; pdf: boolean }[]; assignments: { id: string; file: boolean }[] };
type Placed = { id: string; is_published: boolean; enrollments: { count: number }[]; modules: { position: number; lessons: { id: string; title: string; position: number; content: { video_path: string | null; pdf_path: string | null } | null }[] }[]; assignments: { id: string; title: string; file_path: string | null }[] };

/** Pour une formation en ligne ou déjà suivie : les fichiers qu'elle a déjà, dans l'ordre du fichier importé. Rend null si elle peut être importée en entier, ou si son programme a changé. */
export async function findGaps(address: string, titles: string[], tasks: string[]): Promise<Gaps | null> {
  const staff = await getTeam();
  if (!staff || !Array.isArray(titles) || !Array.isArray(tasks)) return null;
  const { data } = await staff.supabase.from("courses")
    .select("id, is_published, enrollments(count), modules(position, lessons(id, title, position, content:lesson_contents(video_path, pdf_path))), assignments(id, title, file_path)")
    .eq("slug", slugify(text(address, 80))).maybeSingle().overrideTypes<Placed, { merge: false }>();
  if (!data || (!data.is_published && !data.enrollments[0]?.count)) return null;
  const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;
  const lessons = data.modules.sort(byPosition).flatMap((m) => m.lessons.sort(byPosition));
  const homework = tasks.map((title) => data.assignments.find((a) => a.title === text(title, 140)));
  if (lessons.length !== titles.length || lessons.some((l, i) => l.title !== text(titles[i], 140)) || homework.some((a) => !a)) return null;
  return {
    id: data.id,
    lessons: lessons.map((l) => ({ id: l.id, video: Boolean(l.content?.video_path), pdf: Boolean(l.content?.pdf_path) })),
    assignments: homework.map((a) => ({ id: a!.id, file: Boolean(a!.file_path) })),
  };
}

export async function attachFile(lesson: string, kind: "video" | "pdf", path: string): Promise<Result> {
  if (!text(path, 300).startsWith(`${lesson}/`)) return fail("Envoyez à nouveau le fichier.");
  return act((db) => db.from("lesson_contents").update({ [`${pick(kind, ["video", "pdf"])}_path`]: path }).eq("lesson_id", lesson).select("lesson_id").single());
}

// ---------- Étudiants

export async function setAccess(user: string, course: string, open: boolean): Promise<Result> {
  return act((db) => db.rpc("set_access", { p_user: user, p_course: course, p_open: open === true }), { P0002: "Cette formation a été payée : elle ne peut pas être retirée." });
}

// ---------- Équipe

export async function addMember(form: Record<string, string>): Promise<Result> {
  return act((db) => db.rpc("add_member", { p_email: text(form?.email, 254), p_role: pick<Role>(form?.role, ["instructor", "academic", "admin"]) }),
    { P0002: "Aucun compte confirmé avec cet e-mail. La personne doit d'abord s'inscrire sur le site." });
}

export async function removeMember(user: string, role: Role): Promise<Result> {
  return act((db) => db.from("user_roles").delete().eq("user_id", user).eq("role", role).neq("role", "super_admin").select("role").single());
}

// ---------- Messages

export async function handleMessage(id: string, done: boolean): Promise<Result> {
  return act((db) => db.from("contact_messages").update({ handled_at: done === true ? new Date().toISOString() : null }).eq("id", id).select("id").single());
}

// ---------- Certificats

export async function revokeCertificate(number: string): Promise<Result> {
  return act((db) => db.rpc("revoke_certificate", { p_number: number }));
}
