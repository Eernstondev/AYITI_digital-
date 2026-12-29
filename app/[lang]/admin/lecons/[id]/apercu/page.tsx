import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/student/lesson-view";
import { LessonText } from "@/components/ui/lesson-text";
import { requireStaff } from "@/lib/admin";
import { getLang, getMessages } from "@/lib/i18n";
import { getLessonContent } from "@/lib/learning";

/** La leçon telle que l'étudiant la voit. Rien n'est enregistré. */
export default async function LessonPreview({ params }: PageProps<"/[lang]/admin/lecons/[id]/apercu">) {
  const { id } = await params;
  const lang = await getLang(params);
  const back = `/${lang}/admin/lecons/${id}`;
  const db = await requireStaff();
  const [{ data }, content] = await Promise.all([db.from("lessons").select("title").eq("id", id).maybeSingle(), getLessonContent(id)]);
  if (!data) notFound();
  return (
    <div className="space">
      <Link href={back} className="link inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />Modifier la leçon</Link>
      <h1 className="mt-6 mb-8 text-[10vw] leading-none sm:mb-10 sm:text-6xl">{data.title}</h1>
      {content
        ? <LessonView preview t={getMessages(lang).player} lang={lang} id={id} title={data.title} video={content.video} pdf={content.pdf} quiz={content.quiz} done={false} back={back}><LessonText text={content.body} /></LessonView>
        : <p className="letter">Cette leçon est encore vide.</p>}
    </div>
  );
}
