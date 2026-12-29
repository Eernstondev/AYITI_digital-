import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type Editor, formatDate } from "@/lib/admin";
import { MIN_QUESTIONS } from "@/lib/exam";
import { ExamSettings } from "../exam-settings";
import { Heading, Table } from "../parts";
import { QuestionBank } from "../question-bank";

const ends = { sent: "Terminé", time: "Temps écoulé", exits: "Arrêté après 3 sorties" };
type Attempt = { id: string; user_id: string; score_percent: number; passed: boolean; exits: number; reason: keyof typeof ends; finished_at: string };

/** Réglages de l'examen, questions et résultats d'une formation. */
export async function ExamScreen({ db, base, owner, id }: Editor & { id: string }) {
  const [{ data: course }, questions, attempts] = await Promise.all([
    db.from("courses").select("title, instructor_id, certification, exam_count, exam_minutes, exam_strict, pass_percent").eq("id", id).is("deleted_at", null).maybeSingle(),
    db.from("exam_questions").select("id, question, options, correct_index").eq("course_id", id).order("question"),
    db.from("exam_attempts").select("id, user_id, score_percent, passed, exits, reason, finished_at").eq("course_id", id).not("finished_at", "is", null)
      .order("finished_at", { ascending: false }).limit(50).overrideTypes<Attempt[], { merge: false }>(),
  ]);
  if (!course || (owner && course.instructor_id !== owner)) notFound();
  const { data: people } = await db.from("profiles").select("id, first_name, last_name").in("id", [...new Set((attempts.data ?? []).map((a) => a.user_id))]);
  const name = (user: string) => { const p = people?.find((one) => one.id === user); return p ? `${p.first_name} ${p.last_name}`.trim() : "Sans nom"; };
  const total = questions.data?.length ?? 0;
  return (
    <div className="space">
      <Link href={`${base}/formations/${id}`} className="link mb-6 inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />{course.title}</Link>
      <Heading>Examen</Heading>
      {course.certification === "progress" && <p className="letter mb-8">Cette formation n&apos;a pas encore d&apos;examen. Enregistrez ces réglages pour l&apos;ajouter : il faudra le réussir pour avoir le certificat.</p>}
      <ExamSettings course={id} count={course.exam_count} minutes={course.exam_minutes} pass={course.pass_percent} strict={course.exam_strict} />

      <span aria-hidden className="mark mt-16" />
      <h2 className="mt-8 mb-3 text-4xl">Réserve de questions</h2>
      <p className="letter mb-7">
        {total < MIN_QUESTIONS ? `L'examen s'ouvre à partir de ${MIN_QUESTIONS} questions. Vous en avez ${total}.` : `Vous avez ${total} questions.`}
        {` Écrivez-en au moins ${course.exam_count * 2} : chaque étudiant aura un examen différent.`}
      </p>
      <QuestionBank course={id} questions={questions.data ?? []} />

      {!owner && <>
      <span aria-hidden className="mark mt-16" />
      <h2 className="mt-8 mb-6 text-4xl">Résultats</h2>
      <Table empty="Personne n'a encore passé cet examen." head={["Date", "Étudiant", "Note", "Résultat", "Sorties", "Fin"]} rows={(attempts.data ?? []).map((a) => [
        formatDate(a.finished_at), <Link key="student" href={`${base}/etudiants/${a.user_id}`} className="link">{name(a.user_id)}</Link>, `${a.score_percent} %`, a.passed ? "Réussi" : "Raté",
        <span key="exits" className={a.exits > 0 ? "font-semibold text-brand" : ""}>{a.exits}</span>, ends[a.reason],
      ])} />
      </>}
    </div>
  );
}
