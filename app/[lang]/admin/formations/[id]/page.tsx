import { notFound } from "next/navigation";
import { CourseForm, type EditableCourse } from "@/components/admin/course-form";
import { CourseHead } from "@/components/admin/course-head";
import { Programme } from "@/components/admin/programme";
import { type CourseStudent, ExamPart, HomeworkPart, StudentsPart } from "@/components/admin/screens/course-parts";
import { requireStaff } from "@/lib/admin";
import { courseColumns, type CourseRow, toCourse } from "@/lib/courses";
import { getLang } from "@/lib/i18n";

type Row = CourseRow & EditableCourse & { archived_at: string | null; enrollments: { count: number }[]; exam_questions: { count: number }[] };

export default async function AdminCourse({ params }: PageProps<"/[lang]/admin/formations/[id]">) {
  const { id } = await params;
  const lang = await getLang(params);
  const base = `/${lang}/admin`;
  const db = await requireStaff();
  const [{ data }, categories, instructors, students] = await Promise.all([
    db.from("courses").select(`${courseColumns}, category_id, instructor_id, is_published, archived_at, enrollments(count), exam_questions(count)`).eq("id", id).is("deleted_at", null).maybeSingle().overrideTypes<Row, { merge: false }>(),
    db.from("categories").select("id, name").order("position"),
    db.from("instructors").select("id, name").order("name"),
    db.rpc("course_students", { p_course: id }),
  ]);
  if (!data) notFound();
  const course = toCourse(data);
  const state = data.archived_at ? "archived" : data.is_published ? "online" : "draft";
  return (
    <>
      <CourseHead id={id} slug={course.slug} title={course.title} state={state} ready={course.ready} students={data.enrollments[0]?.count ?? 0} list={`${base}/formations`} site={`/${lang}`} />
      <div className="space">
        <h2 className="mb-2 text-4xl">Programme</h2>
        <Programme course={id} modules={course.modules} base={base} />
        <HomeworkPart db={db} base={base} course={id} />
        <ExamPart base={base} course={id} exam={course.certification === "exam"} questions={data.exam_questions[0]?.count ?? 0} />
        <StudentsPart students={(students.data as CourseStudent[] | null) ?? []} admin={base} />
        <span aria-hidden className="mark mt-16" />
        <h2 className="mt-8 mb-7 text-4xl">Informations</h2>
        <CourseForm course={data} categories={(categories.data ?? []).map((c) => [c.id, c.name.fr])} instructors={(instructors.data ?? []).map((i) => [i.id, i.name])} />
      </div>
    </>
  );
}
