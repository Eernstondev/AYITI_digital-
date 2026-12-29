import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseForm, type EditableCourse } from "@/components/admin/course-form";
import { CourseHead } from "@/components/admin/course-head";
import { Programme } from "@/components/admin/programme";
import { requireStaff } from "@/lib/admin";
import { courseColumns, type CourseRow, toCourse } from "@/lib/courses";
import { MIN_QUESTIONS } from "@/lib/exam";
import { getLang } from "@/lib/i18n";

type Row = CourseRow & EditableCourse & { archived_at: string | null; enrollments: { count: number }[]; exam_questions: { count: number }[] };

export default async function AdminCourse({ params }: PageProps<"/[lang]/admin/formations/[id]">) {
  const { id } = await params;
  const lang = await getLang(params);
  const base = `/${lang}/admin`;
  const db = await requireStaff();
  const [{ data }, categories] = await Promise.all([
    db.from("courses").select(`${courseColumns}, category_id, is_published, archived_at, enrollments(count), exam_questions(count)`).eq("id", id).is("deleted_at", null).maybeSingle().overrideTypes<Row, { merge: false }>(),
    db.from("categories").select("id, name").order("position"),
  ]);
  if (!data) notFound();
  const course = toCourse(data);
  const state = data.archived_at ? "archived" : data.is_published ? "online" : "draft";
  const questions = data.exam_questions[0]?.count ?? 0;
  return (
    <>
      <CourseHead id={id} slug={course.slug} title={course.title} state={state} ready={course.ready} students={data.enrollments[0]?.count ?? 0} list={`${base}/formations`} site={`/${lang}`} />
      <div className="space">
        <h2 className="mb-2 text-4xl">Programme</h2>
        <Programme course={id} modules={course.modules} base={base} />
        <span aria-hidden className="mark mt-16" />
        <h2 className="mt-8 mb-4 text-4xl">Examen</h2>
        {course.certification === "progress"
          ? <p className="letter">Pas d&apos;examen : l&apos;étudiant reçoit son certificat quand toutes les leçons sont finies. Pour en ajouter un, choisissez « Après un examen » dans les informations.</p>
          : <>
              <p className="letter mb-6">{questions < MIN_QUESTIONS ? `L'examen n'est pas encore ouvert : écrivez au moins ${MIN_QUESTIONS} questions. Vous en avez ${questions}.` : `${questions} questions dans la réserve.`}</p>
              <Link href={`${base}/formations/${id}/examen`} className="btn">{questions === 0 ? "Préparer l'examen" : "Régler l'examen"}</Link>
            </>}
        <span aria-hidden className="mark mt-16" />
        <h2 className="mt-8 mb-7 text-4xl">Informations</h2>
        <CourseForm course={data} categories={(categories.data ?? []).map((c) => [c.id, c.name.fr])} />
      </div>
    </>
  );
}
