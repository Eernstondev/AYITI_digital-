import { redirect } from "next/navigation";
import { CourseOutline } from "@/components/student/course-outline";
import { FinalGrade, type Grade } from "@/components/student/final-grade";
import { type ExamInfo, MIN_QUESTIONS } from "@/lib/exam";
import { getLang, getMessages } from "@/lib/i18n";
import { getLearning } from "@/lib/learning";
import { getSession } from "@/lib/supabase/server";

export default async function CourseHome({ params }: PageProps<"/[lang]/espace/cours/[slug]">) {
  const { slug } = await params;
  const lang = await getLang(params);
  const item = (await getLearning()).find(({ course }) => course.slug === slug);
  // Formation pas encore ouverte à cet étudiant : sa page publique explique comment y entrer.
  if (!item) redirect(`/${lang}/formations/${slug}`);

  const waiting = item.complete && item.course.certification === "exam" && !item.certificate;
  const info = waiting ? ((await (await getSession())?.supabase.rpc("exam_info", { p_course: item.course.id }))?.data as ExamInfo | null) : null;
  const { grading } = item.course;
  const grade = grading ? ((await (await getSession())?.supabase.rpc("my_grade", { p_course: item.course.id }))?.data as Grade | null) : null;
  const m = getMessages(lang);
  return <CourseOutline item={item} examReady={(info?.questions ?? 0) >= MIN_QUESTIONS} lang={lang} t={m.space} exam={m.exam} work={m.homework}
    grade={grading && grade && <FinalGrade t={m.grade} weights={grading} grade={grade} pass={item.course.passPercent} />} />;
}
