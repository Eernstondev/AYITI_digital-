import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LessonView } from "@/components/student/lesson-view";
import { LessonText } from "@/components/ui/lesson-text";
import { getLang, getMessages } from "@/lib/i18n";
import { getLearning, getLessonContent } from "@/lib/learning";

export default async function LessonPage({ params }: PageProps<"/[lang]/espace/cours/[slug]/[lesson]">) {
  const { slug, lesson: id } = await params;
  const lang = await getLang(params);
  const t = getMessages(lang).player;
  const back = `/${lang}/espace/cours/${slug}`;
  const item = (await getLearning()).find(({ course }) => course.slug === slug);
  const lessons = item?.course.modules.flatMap((m) => m.lessons).filter((l) => l.ready) ?? [];
  const index = lessons.findIndex((l) => l.id === id);
  const content = index < 0 ? null : await getLessonContent(id);
  if (!item || !content) redirect(back);

  const { title } = lessons[index];
  const next = lessons[index + 1];
  return (
    <div key={id} className="space arrive">
      <Link href={back} className="link inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />{item.course.title}</Link>
      <p className="mt-6 text-lg text-body">{t.position.replace("{n}", String(index + 1)).replace("{total}", String(lessons.length))}</p>
      <h1 className="mt-1 mb-8 text-[10vw] leading-none sm:mb-10 sm:text-6xl">{title}</h1>
      <LessonView t={t} lang={lang} id={id} title={title} video={content.video} pdf={content.pdf} quiz={content.quiz} done={item.done.includes(id)} next={next && `${back}/${next.id}`} back={back}>
        <LessonText text={content.body} t={t} />
      </LessonView>
    </div>
  );
}
