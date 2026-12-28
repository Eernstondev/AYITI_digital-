import { notFound } from "next/navigation";
import { CoursePlayer } from "@/components/student/course-player";
import { getCourse, getEnrolledCourses } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";

export function generateStaticParams() {
  return getEnrolledCourses().map(({ slug }) => ({ slug }));
}

export default async function PlayerPage({ params }: PageProps<"/[lang]/espace/cours/[slug]">) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course || !getEnrolledCourses().includes(course)) notFound();
  return <CoursePlayer course={course} t={getMessages(await getLang(params)).player} />;
}
