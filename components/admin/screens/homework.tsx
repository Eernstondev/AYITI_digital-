import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonText } from "@/components/ui/lesson-text";
import { type Editor, formatDate } from "@/lib/admin";
import { isLate } from "@/lib/homework";
import { getMessages } from "@/lib/i18n";
import { AssignmentForm } from "../assignment-form";
import { GradeForm } from "../grade-form";
import { Heading } from "../parts";

type Submission = { id: string; user_id: string; body: string; file_path: string | null; file_name: string | null; submitted_at: string; status: "sent" | "accepted" | "redo"; grade: number | null; feedback: string };
type Row = {
  course_id: string; title: string; instructions: string; file_path: string | null; due_at: string | null; is_required: boolean; kind: string;
  course: { title: string; instructor_id: string | null; grading: object | null }; submissions: Submission[];
};
const order = { sent: 0, redo: 1, accepted: 2 };
const states = { sent: "À corriger", redo: "À refaire par l'étudiant", accepted: "Accepté" };

/** Un devoir : la consigne, puis le travail reçu, à corriger en premier. */
export async function HomeworkScreen({ db, base, owner, id }: Editor & { id: string }) {
  const { data } = await db.from("assignments")
    .select("course_id, title, instructions, file_path, due_at, is_required, kind, course:courses(title, instructor_id, grading), submissions(id, user_id, body, file_path, file_name, submitted_at, status, grade, feedback)")
    .eq("id", id).maybeSingle().overrideTypes<Row, { merge: false }>();
  if (!data || (owner && data.course.instructor_id !== owner)) notFound();

  const list = data.submissions.toSorted((a, b) => order[a.status] - order[b.status] || a.submitted_at.localeCompare(b.submitted_at));
  const [people, links] = await Promise.all([
    db.rpc("course_students", { p_course: data.course_id }),
    Promise.all(list.map(async (s) => s.file_path && (await db.storage.from("devoirs").createSignedUrl(s.file_path, 3600, { download: s.file_name ?? true })).data?.signedUrl)),
  ]);
  const names = new Map((people.data as { user_id: string; name: string }[] ?? []).map((p) => [p.user_id, p.name]));
  return (
    <div className="space">
      <Link href={`${base}/formations/${data.course_id}`} className="link mb-6 inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />{data.course.title}</Link>
      <Heading>{data.title}</Heading>
      <AssignmentForm id={id} title={data.title} instructions={data.instructions} file={data.file_path ?? ""} due={data.due_at} required={data.is_required} kind={data.kind} graded={data.course.grading !== null} back={`${base}/formations/${data.course_id}`} received={list.length} />

      <span aria-hidden className="mark mt-16" />
      <h2 className="mt-8 mb-6 text-4xl">Travail reçu</h2>
      {list.length === 0 && <p className="letter">Personne n&apos;a encore envoyé son travail.</p>}
      <ul className="flex flex-col gap-3">
        {list.map((s, i) => (
          <li key={s.id} className="bg-soft p-5 sm:p-8">
            <p className="flex flex-wrap justify-between gap-x-6"><strong className="text-2xl tracking-[-0.03em]">{names.get(s.user_id) ?? "Sans nom"}</strong><span className={s.status === "sent" ? "font-semibold text-brand" : "text-body"}>{states[s.status]}</span></p>
            <p className="mt-1 text-body">Envoyé le {formatDate(s.submitted_at, "long")}{isLate(s.submitted_at, data.due_at) && ", en retard"}</p>
            {s.body && <div className="mt-5 flex max-w-3xl flex-col gap-4 font-serif text-xl leading-relaxed [overflow-wrap:anywhere]"><LessonText text={s.body} t={getMessages("fr").player} /></div>}
            {links[i] && <a href={links[i]} className="btn-line mt-5 [overflow-wrap:anywhere]">Télécharger {s.file_name}</a>}
            <GradeForm id={s.id} status={s.status} grade={s.grade} feedback={s.feedback} />
          </li>
        ))}
      </ul>
    </div>
  );
}

type Waiting = { id: string; title: string; course: { title: string }; submissions: { id: string }[] };

/** Devoirs qui attendent une correction, dans tous les cours. */
export async function getWaiting({ db, owner }: Editor) {
  let query = db.from("assignments").select("id, title, course:courses!inner(title), submissions!inner(id)").eq("submissions.status", "sent");
  if (owner) query = query.eq("course.instructor_id", owner);
  const { data, error } = await query.overrideTypes<Waiting[], { merge: false }>();
  if (error) throw new Error(error.message);
  return data;
}

export function WaitingList({ list, base }: { list: Waiting[]; base: string }) {
  if (list.length === 0) return <p className="letter">Aucun devoir à corriger.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {list.map((a) => (
        <li key={a.id}>
          <Link href={`${base}/devoirs/${a.id}`} className="flex min-h-[4.75rem] items-center justify-between gap-4 bg-ink px-5 py-4 text-white transition-colors hover:bg-brand">
            <span className="min-w-0"><strong className="block text-xl">{a.title}</strong><span>{a.course.title}</span></span><strong className="shrink-0">{a.submissions.length} à corriger</strong>
          </Link>
        </li>
      ))}
    </ul>
  );
}
