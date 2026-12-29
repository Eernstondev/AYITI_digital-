import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { HomeworkForm } from "@/components/student/homework-form";
import { LessonText } from "@/components/ui/lesson-text";
import { getLang, getMessages } from "@/lib/i18n";
import { getHomework, getLearning } from "@/lib/learning";

export default async function HomeworkPage({ params }: PageProps<"/[lang]/espace/cours/[slug]/devoirs/[id]">) {
  const { slug, id } = await params;
  const lang = await getLang(params);
  const course = (await getLearning()).find((item) => item.course.slug === slug)?.course;
  if (!course) redirect(`/${lang}/formations/${slug}`);
  const homework = await getHomework(id, course.id);
  if (!homework) notFound();
  const m = getMessages(lang);
  const t = m.homework;
  const { sent } = homework;
  const date = (value: string) => new Date(value).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "America/Port-au-Prince" });
  return (
    <div className="space">
      <Link href={`/${lang}/espace/cours/${slug}`} className="link inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />{course.title}</Link>
      <h1 className="mt-6 text-[10vw] leading-none [overflow-wrap:anywhere] sm:text-6xl">{homework.title}</h1>
      <p className="mt-4 mb-8 text-lg text-body">{homework.is_required ? t.required : t.optional}{homework.due_at && `. ${t.due.replace("{date}", date(homework.due_at))}`}</p>
      <div className="flex max-w-[40rem] flex-col gap-[1em] font-serif text-xl leading-[1.65]"><LessonText text={homework.instructions} t={m.player} /></div>
      {homework.file && <a href={homework.file} target="_blank" rel="noreferrer" className="btn-line mt-8"><Download aria-hidden className="size-5" />{t.openFile}</a>}

      {sent && (
        <section className={`mt-12 max-w-[44rem] p-6 text-white sm:p-9 ${sent.status === "redo" ? "bg-brand" : "bg-ink"}`}>
          <h2 className="text-3xl">{t[sent.status]}</h2>
          <p className="mt-2">{t.sentOn.replace("{date}", date(sent.submitted_at))}{sent.file_name && `, ${sent.file_name}`}</p>
          {sent.grade !== null && <p className="mt-5 text-5xl font-bold tracking-[-0.04em]">{sent.grade} / 100</p>}
          {sent.feedback && sent.status !== "sent" && <p className="mt-5 font-serif text-xl leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{sent.feedback}</p>}
        </section>
      )}
      {sent?.status !== "accepted" && <HomeworkForm key={sent?.submitted_at} id={id} t={t} body={sent?.body ?? ""} file={sent?.file_path ? { path: sent.file_path, name: sent.file_name ?? "" } : null} again={Boolean(sent)} />}
    </div>
  );
}
