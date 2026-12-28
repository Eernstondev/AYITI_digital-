import { MyCourses } from "@/components/student/my-courses";
import { getEnrolledCourses } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";

export default async function StudentHome({ params }: PageProps<"/[lang]/espace">) {
  const lang = await getLang(params);
  const t = getMessages(lang).space;
  return (
    <>
      <h1 className="mb-1 text-3xl">{t.hello}</h1>
      <p className="mb-8 text-body">{t.welcome}</p>
      <MyCourses lang={lang} t={t} courses={getEnrolledCourses()} />
    </>
  );
}
