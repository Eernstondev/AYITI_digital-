import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonForm } from "@/components/admin/lesson-form";
import { Heading } from "@/components/admin/parts";
import { requireStaff } from "@/lib/admin";
import { getLang } from "@/lib/i18n";
import type { Quiz } from "@/lib/types";

type Content = { body: string; video_path: string | null; pdf_path: string | null; quiz: Quiz[] };
type Row = { title: string; module: { course: { id: string; title: string } }; content: Content | null };

export default async function AdminLesson({ params }: PageProps<"/[lang]/admin/lecons/[id]">) {
  const { id } = await params;
  const base = `/${await getLang(params)}/admin`;
  const db = await requireStaff();
  const { data } = await db.from("lessons").select("title, module:modules(course:courses(id, title)), content:lesson_contents(body, video_path, pdf_path, quiz)")
    .eq("id", id).maybeSingle().overrideTypes<Row, { merge: false }>();
  if (!data) notFound();
  const { course } = data.module;
  return (
    <div className="space">
      <Link href={`${base}/formations/${course.id}`} className="link mb-6 inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />{course.title}</Link>
      <Heading action={<Link href={`${base}/lecons/${id}/apercu`} className="btn-line">Voir comme un étudiant</Link>}>{data.title}</Heading>
      <LessonForm id={id} title={data.title} body={data.content?.body ?? ""} video={data.content?.video_path ?? ""} pdf={data.content?.pdf_path ?? ""} quiz={data.content?.quiz ?? []} />
    </div>
  );
}
