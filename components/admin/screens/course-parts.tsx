import Link from "next/link";
import { type Client, formatDate } from "@/lib/admin";
import { MIN_QUESTIONS } from "@/lib/exam";
import { NewAssignment } from "../new-assignment";
import { Table } from "../parts";

const Title = ({ children }: { children: string }) => <><span aria-hidden className="mark mt-16" /><h2 className="mt-8 mb-6 text-4xl">{children}</h2></>;

type Assignment = { id: string; title: string; instructions: string; file_path: string | null; due_at: string | null; is_required: boolean; submissions: { status: string }[] };

export async function HomeworkPart({ db, base, course }: { db: Client; base: string; course: string }) {
  const { data, error } = await db.from("assignments").select("id, title, instructions, file_path, due_at, is_required, submissions(status)").eq("course_id", course).order("created_at").overrideTypes<Assignment[], { merge: false }>();
  if (error) throw new Error(error.message);
  return (
    <section>
      <Title>Devoirs</Title>
      <ul className="mb-2 flex flex-col gap-2">
        {data.map((a) => {
          const waiting = a.submissions.filter((s) => s.status === "sent").length;
          const empty = !a.instructions && !a.file_path;
          return (
            <li key={a.id}>
              <Link href={`${base}/devoirs/${a.id}`} className="flex min-h-[4.75rem] flex-wrap items-center justify-between gap-x-6 bg-soft px-5 py-3 transition-colors hover:bg-ink hover:text-white">
                <span className="min-w-0"><strong className="block">{a.title}</strong><span>{empty ? "À écrire, caché aux étudiants" : [a.is_required && "Obligatoire", a.due_at && `pour le ${formatDate(a.due_at)}`].filter(Boolean).join(", ") || "Facultatif"}</span></span>
                <span>{waiting > 0 ? <strong>{waiting} à corriger</strong> : `${a.submissions.length} reçu${a.submissions.length > 1 ? "s" : ""}`}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <NewAssignment course={course} base={base} />
    </section>
  );
}

export function ExamPart({ base, course, exam, questions }: { base: string; course: string; exam: boolean; questions: number }) {
  return (
    <section>
      <Title>Examen</Title>
      <p className="letter mb-6">
        {!exam ? "Pas d'examen : l'étudiant reçoit son certificat quand les leçons et les devoirs obligatoires sont finis."
          : questions < MIN_QUESTIONS ? `L'examen n'est pas encore ouvert : écrivez au moins ${MIN_QUESTIONS} questions. Vous en avez ${questions}.` : `${questions} questions dans la réserve.`}
      </p>
      <Link href={`${base}/formations/${course}/examen`} className="btn">{!exam ? "Ajouter un examen" : questions === 0 ? "Préparer l'examen" : "Régler l'examen"}</Link>
    </section>
  );
}

export type CourseStudent = { user_id: string; name: string; since: string; done: number; total: number; score: number | null; waiting: number; certified: boolean };

/** `admin` : adresse de l'administration, pour ouvrir la fiche d'un étudiant. */
export function StudentsPart({ students, admin }: { students: CourseStudent[]; admin?: string }) {
  return (
    <section>
      <Title>Étudiants</Title>
      <Table empty="Personne ne suit encore cette formation." head={["Nom", "Inscrit le", "Leçons", "Examen", "Devoirs à corriger", "Certificat"]} rows={students.map((s) => [
        admin ? <Link key="name" href={`${admin}/etudiants/${s.user_id}`} className="link">{s.name}</Link> : <strong key="name">{s.name}</strong>,
        formatDate(s.since), `${s.done} sur ${s.total}`, s.score === null ? "" : `${s.score} %`, s.waiting > 0 ? <strong key="w" className="text-brand">{s.waiting}</strong> : "", s.certified ? "Reçu" : "",
      ])} />
    </section>
  );
}
