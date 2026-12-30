import { redirect } from "next/navigation";
import { ExamRoom } from "@/components/student/exam-room";
import { type ExamInfo, MIN_QUESTIONS } from "@/lib/exam";
import { getLang, getMessages } from "@/lib/i18n";
import { getLearning, getProfile } from "@/lib/learning";
import { getSession } from "@/lib/supabase/server";

export default async function ExamPage({ params }: PageProps<"/[lang]/espace/cours/[slug]/examen">) {
  const { slug } = await params;
  const lang = await getLang(params);
  const t = getMessages(lang).exam;
  const back = `/${lang}/espace/cours/${slug}`;
  const [session, items, profile] = await Promise.all([getSession(), getLearning(), getProfile()]);
  const item = items.find(({ course }) => course.slug === slug);
  if (!session || !item || item.course.certification !== "exam") redirect(back);

  const { data, error } = await session.supabase.rpc("exam_info", { p_course: item.course.id });
  if (error) throw new Error(`Examen : ${error.message}`);
  const info = data as ExamInfo;
  if (!info.open && !item.certificate && (!info.lessons_done || info.questions < MIN_QUESTIONS)) redirect(back);

  const student = `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}, ${profile?.phone || session.email}`.trim();
  return <ExamRoom t={item.course.grading ? { ...t, rulePass: t.ruleTotal, needed: t.neededTotal } : t} lang={lang} course={item.course.id} title={item.course.title} back={back} info={info} student={student} certificate={item.certificate} />;
}
