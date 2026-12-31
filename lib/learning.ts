import { cache } from "react";
import { courseColumns, type CourseRow, toCourse } from "./courses";
import type { Homework } from "./homework";
import { getSession } from "./supabase/server";
import type { Course, Lesson, Quiz } from "./types";

export type Receipt = { transaction: string; amount: number; method: string; date: string };
/** `complete` : toutes les leçons sont finies, y compris celles qui manquaient, et les devoirs obligatoires sont acceptés. `score` : meilleure note à l'examen.
 * `closed` : modules qui attendent la fin des précédents.
 * `resume` : leçon à ouvrir pour continuer. Absente tant qu'aucune leçon n'est prête. `seenAt` : dernière visite d'une leçon. */
export type Learning = { course: Course; done: string[]; total: number; complete: boolean; certificate?: string; score?: number; resume?: Lesson; seenAt: string; receipt?: Receipt; homework: Homework[]; closed: string[] };

type HomeworkRow = { id: string; course_id: string; title: string; instructions: string; file_path: string | null; due_at: string | null; is_required: boolean; submissions: { status: Homework["status"] }[] };
type OrderRow = { amount_htg: number; course: { slug: string } | null; payments: { provider: string; reference: string; status: string; reviewed_at: string }[] };

/** Reçus des commandes payées de l'étudiant connecté, par formation. */
export async function getReceipts(slug?: string): Promise<Map<string, Receipt>> {
  const receipts = new Map<string, Receipt>();
  const session = await getSession();
  if (!session) return receipts;
  let query = session.supabase
    .from("orders").select("amount_htg, course:courses!inner(slug), payments(provider, reference, status, reviewed_at)")
    .eq("user_id", session.id).eq("status", "paid");
  if (slug) query = query.eq("course.slug", slug);
  const { data, error } = await query.overrideTypes<OrderRow[], { merge: false }>();
  if (error) console.error("Reçus", error.message);
  for (const order of data ?? []) {
    const payment = order.payments.find((p) => p.status === "approved");
    if (order.course && payment) receipts.set(order.course.slug, { transaction: payment.reference, amount: order.amount_htg, method: payment.provider, date: payment.reviewed_at });
  }
  return receipts;
}

/** Formations ouvertes à l'étudiant connecté, la plus récente en premier, avec sa progression. */
export const getLearning = cache(async (): Promise<Learning[]> => {
  const session = await getSession();
  if (!session) return [];
  const [courses, progress, receipts, certificates, exams, homework] = await Promise.all([
    session.supabase.from("enrollments").select(`course:courses(${courseColumns})`).eq("user_id", session.id).order("created_at", { ascending: false })
      .overrideTypes<{ course: CourseRow | null }[], { merge: false }>(),
    session.supabase.from("lesson_progress").select("lesson_id, completed_at, updated_at").eq("user_id", session.id).order("updated_at", { ascending: false }),
    getReceipts(),
    session.supabase.from("certificates").select("course_id, number").eq("user_id", session.id).is("revoked_at", null),
    session.supabase.from("exam_attempts").select("course_id, score_percent").eq("user_id", session.id).not("finished_at", "is", null),
    session.supabase.from("assignments").select("id, course_id, title, instructions, file_path, due_at, is_required, submissions(status)").eq("submissions.user_id", session.id).order("created_at")
      .overrideTypes<HomeworkRow[], { merge: false }>(),
  ]);
  const error = courses.error ?? progress.error ?? certificates.error;
  if (error) throw new Error(`Formations de l'étudiant : ${error.message}`);
  // La note est une information en plus : son absence ne doit pas fermer l'espace.
  if (exams.error) console.error("Notes d'examen", exams.error.message);
  if (homework.error) console.error("Devoirs", homework.error.message);

  return courses.data!.flatMap(({ course: row }) => {
    if (!row) return [];
    const course = toCourse(row);
    const all = course.modules.flatMap((m) => m.lessons);
    const lessons = all.filter((l) => l.ready);
    const seen = progress.data!.filter((p) => lessons.some((l) => l.id === p.lesson_id));
    const done = seen.filter((p) => p.completed_at).map((p) => p.lesson_id as string);
    // La dernière leçon ouverte si elle n'est pas finie, sinon la première qui reste.
    const open = seen[0] && !seen[0].completed_at ? seen[0].lesson_id : undefined;
    const resume = lessons.find((l) => l.id === open) ?? lessons.find((l) => !done.includes(l.id)) ?? lessons[0];
    const scores = (exams.data ?? []).filter((e) => e.course_id === course.id).map((e) => e.score_percent as number);
    // La base applique la même règle avant de donner une leçon.
    const firstOpen = course.modules.findIndex((m) => m.lessons.some((l) => l.ready && !done.includes(l.id)));
    const closed = firstOpen < 0 ? [] : course.modules.slice(firstOpen + 1).filter((m) => !m.lessons.some((l) => done.includes(l.id))).map((m) => m.id);
    // Un devoir sans consigne est encore en préparation.
    const tasks = (homework.data ?? []).filter((h) => h.course_id === course.id && (h.instructions || h.file_path))
      .map((h): Homework => ({ id: h.id, title: h.title, due: h.due_at, required: h.is_required, status: h.submissions[0]?.status }));
    const accepted = tasks.every((h) => !h.required || h.status === "accepted");
    return [{ course, homework: tasks, closed, done, total: lessons.length, complete: all.length > 0 && done.length === all.length && accepted, resume,
      certificate: certificates.data!.find((c) => c.course_id === course.id)?.number, score: scores.length ? Math.max(...scores) : undefined, seenAt: seen[0]?.updated_at ?? "", receipt: receipts.get(course.slug) }];
  });
});

const FILE_LIFE = 3 * 3600; // Une adresse de fichier copiée ne marche que trois heures.

/** Contenu d'une leçon. La base ne le donne qu'aux étudiants inscrits. */
export async function getLessonContent(id: string) {
  const session = await getSession();
  const { data } = session ? await session.supabase.from("lesson_contents").select("body, video_path, pdf_path, quiz").eq("lesson_id", id).maybeSingle() : { data: null };
  if (!session || !data) return null;
  const sign = async (path: string | null) => {
    if (!path || path.startsWith("https://")) return path;
    return (await session.supabase.storage.from("lessons").createSignedUrl(path, FILE_LIFE)).data?.signedUrl ?? null;
  };
  const [video, pdf] = await Promise.all([sign(data.video_path), sign(data.pdf_path)]);
  return { body: data.body as string, quiz: data.quiz as Quiz[], video, pdf };
}

export type Question = { id: string; mine: boolean; question: string; answer: string | null };

/** Questions sous une leçon : celles de l'étudiant, puis celles que le formateur partage. */
export async function getQuestions(lesson: string): Promise<Question[]> {
  const session = await getSession();
  const { data, error } = session ? await session.supabase.rpc("lesson_answers", { p_lesson: lesson }) : { data: null, error: null };
  if (error) console.error("Questions", error.message);
  return (data as Question[] | null) ?? [];
}

/** Réponses du formateur que l'étudiant n'a pas encore vues. */
export async function getNewAnswers(): Promise<{ lesson_id: string; lesson: string; course_slug: string }[]> {
  const session = await getSession();
  const { data, error } = session ? await session.supabase.rpc("new_answers") : { data: null, error: null };
  if (error) console.error("Réponses", error.message);
  return data ?? [];
}

export async function getProfile() {
  const session = await getSession();
  if (!session) return null;
  const { data } = await session.supabase.from("profiles").select("first_name, last_name, phone, country").eq("id", session.id).maybeSingle();
  return data && { ...data, email: session.email };
}

type HomeworkDetail = {
  title: string; instructions: string; file_path: string | null; due_at: string | null; is_required: boolean;
  submissions: { body: string; file_path: string | null; file_name: string | null; submitted_at: string; status: "sent" | "accepted" | "redo"; grade: number | null; feedback: string }[];
};

/** Un devoir et le travail déjà envoyé par l'étudiant connecté. */
export async function getHomework(id: string, course: string) {
  const session = await getSession();
  const { data } = session ? await session.supabase.from("assignments")
    .select("title, instructions, file_path, due_at, is_required, submissions(body, file_path, file_name, submitted_at, status, grade, feedback)")
    .eq("id", id).eq("course_id", course).eq("submissions.user_id", session.id).maybeSingle().overrideTypes<HomeworkDetail, { merge: false }>() : { data: null };
  if (!session || !data || (!data.instructions && !data.file_path)) return null;
  const file = data.file_path && (await session.supabase.storage.from("devoirs").createSignedUrl(data.file_path, FILE_LIFE)).data?.signedUrl;
  return { ...data, file, sent: data.submissions[0] };
}
