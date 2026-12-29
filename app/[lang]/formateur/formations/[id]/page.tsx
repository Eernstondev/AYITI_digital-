import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseForm, type EditableCourse } from "@/components/admin/course-form";
import { Programme } from "@/components/admin/programme";
import { type CourseStudent, ExamPart, HomeworkPart, StudentsPart } from "@/components/admin/screens/course-parts";
import { SubmitCourse } from "@/components/admin/submit-course";
import { requireEditor } from "@/lib/admin";
import { courseColumns, type CourseRow, toCourse } from "@/lib/courses";
import { getLang } from "@/lib/i18n";

type Row = CourseRow & EditableCourse & { submitted_at: string | null; exam_questions: { count: number }[] };

export default async function InstructorCourse({ params }: PageProps<"/[lang]/formateur/formations/[id]">) {
  const { id } = await params;
  const { db, base, owner } = await requireEditor(await getLang(params), "formateur");
  const [{ data }, people] = await Promise.all([
    db.from("courses").select(`${courseColumns}, category_id, instructor_id, is_published, submitted_at, exam_questions(count)`).eq("id", id).eq("instructor_id", owner!).is("deleted_at", null).maybeSingle().overrideTypes<Row, { merge: false }>(),
    db.rpc("course_students", { p_course: id }),
  ]);
  if (!data) notFound();
  const course = toCourse(data);
  const students = (people.data as CourseStudent[] | null) ?? [];
  return (
    <>
      <header className={`px-5 pt-4 pb-9 text-white sm:pt-8 sm:pb-12 lg:px-10 [&_:focus-visible]:outline-white ${data.is_published ? "bg-brand" : "bg-neutral-800"}`}>
        <Link href={base} className="inline-flex min-h-11 items-center gap-2 hover:underline"><ArrowLeft aria-hidden className="size-5" />Mes cours</Link>
        <h1 className="mt-6 text-[11vw] leading-[0.98] tracking-[-0.05em] [overflow-wrap:anywhere] sm:mt-10 sm:text-7xl">{course.title}</h1>
        <p className="mt-5 max-w-2xl font-serif text-xl sm:text-2xl">
          {data.is_published ? `En ligne. ${students.length} étudiant${students.length > 1 ? "s" : ""}.` : data.submitted_at ? "Proposé à l'administration, qui fixe le prix et le met en ligne." : "Brouillon : seuls vous et l'administration le voyez."}
        </p>
        {!data.is_published && !data.submitted_at && <SubmitCourse id={id} ready={course.ready} />}
      </header>
      <div className="space">
        <h2 className="mb-2 text-4xl">Programme</h2>
        <Programme course={id} modules={course.modules} base={base} />
        <HomeworkPart db={db} base={base} course={id} />
        <ExamPart base={base} course={id} exam={course.certification === "exam"} questions={data.exam_questions[0]?.count ?? 0} />
        <StudentsPart students={students} />
        <span aria-hidden className="mark mt-16" />
        <h2 className="mt-8 mb-7 text-4xl">Informations</h2>
        <CourseForm course={data} />
      </div>
    </>
  );
}
