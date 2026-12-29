import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseForm, type EditableCourse } from "@/components/admin/course-form";
import { CourseState } from "@/components/admin/course-state";
import { Heading } from "@/components/admin/parts";
import { Programme } from "@/components/admin/programme";
import { requireStaff } from "@/lib/admin";
import { courseColumns, type CourseRow, toCourse } from "@/lib/courses";
import { getLang } from "@/lib/i18n";

export default async function AdminCourse({ params }: PageProps<"/[lang]/admin/formations/[id]">) {
  const { id } = await params;
  const base = `/${await getLang(params)}/admin`;
  const db = await requireStaff();
  const [{ data }, categories] = await Promise.all([
    db.from("courses").select(`${courseColumns}, category_id, is_published`).eq("id", id).maybeSingle().overrideTypes<CourseRow & EditableCourse, { merge: false }>(),
    db.from("categories").select("id, name").order("position"),
  ]);
  if (!data) notFound();
  const course = toCourse(data);
  return (
    <>
      <Link href={`${base}/formations`} className="link mb-6 inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />Formations</Link>
      <Heading>{course.title}</Heading>
      <CourseState id={id} title={course.title} published={data.is_published} ready={course.ready} list={`${base}/formations`} />
      <h2 className="mt-14 mb-2 text-3xl">Programme</h2>
      <Programme course={id} modules={course.modules} base={base} />
      <h2 className="mt-16 mb-6 text-3xl">Informations</h2>
      <CourseForm course={data} categories={(categories.data ?? []).map((c) => [c.id, c.name.fr])} />
    </>
  );
}
