import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/student/lesson-view";
import { LessonText } from "@/components/ui/lesson-text";
import type { Editor } from "@/lib/admin";
import { type Lang, getMessages } from "@/lib/i18n";
import { getLessonContent } from "@/lib/learning";
import type { Quiz } from "@/lib/types";
import { LessonForm } from "../lesson-form";
import { Heading } from "../parts";

type Content = { body: string; video_path: string | null; pdf_path: string | null; quiz: Quiz[] };
type Row = { title: string; module: { course: { id: string; title: string; instructor_id: string | null } }; content: Content | null };

async function getLesson({ db, owner, id }: Editor & { id: string }) {
  const { data } = await db.from("lessons").select("title, module:modules(course:courses(id, title, instructor_id)), content:lesson_contents(body, video_path, pdf_path, quiz)")
    .eq("id", id).maybeSingle().overrideTypes<Row, { merge: false }>();
  if (!data || (owner && data.module.course.instructor_id !== owner)) notFound();
  return data;
}

export async function LessonScreen(props: Editor & { id: string }) {
  const { base, id } = props;
  const { title, module: { course }, content } = await getLesson(props);
  return (
    <div className="space">
      <Link href={`${base}/formations/${course.id}`} className="link mb-6 inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />{course.title}</Link>
      <Heading action={<Link href={`${base}/lecons/${id}/apercu`} className="btn-line">Voir comme un étudiant</Link>}>{title}</Heading>
      <LessonForm id={id} title={title} body={content?.body ?? ""} video={content?.video_path ?? ""} pdf={content?.pdf_path ?? ""} quiz={content?.quiz ?? []} />
    </div>
  );
}

/** La leçon telle que l'étudiant la voit. Rien n'est enregistré. */
export async function PreviewScreen({ lang, ...props }: Editor & { id: string; lang: Lang }) {
  const { base, id } = props;
  const back = `${base}/lecons/${id}`;
  const [{ title }, content] = await Promise.all([getLesson(props), getLessonContent(id)]);
  return (
    <div className="space">
      <Link href={back} className="link inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />Modifier la leçon</Link>
      <h1 className="mt-6 mb-8 text-[10vw] leading-none sm:mb-10 sm:text-6xl">{title}</h1>
      {content
        ? <LessonView preview t={getMessages(lang).player} lang={lang} id={id} title={title} video={content.video} pdf={content.pdf} quiz={content.quiz} done={false} back={back}><LessonText text={content.body} t={getMessages(lang).player} /></LessonView>
        : <p className="letter">Cette leçon est encore vide.</p>}
    </div>
  );
}
