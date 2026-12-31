import Link from "next/link";
import { ImportCourse } from "@/components/admin/import-course";
import { NewCourse } from "@/components/admin/new-course";
import { Heading } from "@/components/admin/parts";
import { requireStaff, withoutVideo } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";

type Row = { id: string; title: string; price_htg: number; is_published: boolean; archived_at: string | null; modules: { lessons: { is_ready: boolean; content: { video_path: string | null } | null }[] }[]; enrollments: { count: number }[] };
const views = [
  { key: "", label: "En ligne", empty: "Aucune formation en ligne.", has: (c: Row) => c.is_published },
  { key: "brouillons", label: "Brouillons", empty: "Aucun brouillon.", has: (c: Row) => !c.is_published && !c.archived_at },
  { key: "archives", label: "Archivées", empty: "Aucune formation archivée. Une formation archivée quitte le site, mais ses étudiants la gardent.", has: (c: Row) => c.archived_at !== null },
];

export default async function AdminCourses({ params, searchParams }: PageProps<"/[lang]/admin/formations">) {
  const base = `/${await getLang(params)}/admin`;
  const { vue } = await searchParams;
  const view = views.find((v) => v.key === vue) ?? views[0];
  const db = await requireStaff();
  const [courses, categories] = await Promise.all([
    db.from("courses").select("id, title, price_htg, is_published, archived_at, modules(lessons(is_ready, content:lesson_contents(video_path))), enrollments(count)").is("deleted_at", null).order("title").overrideTypes<Row[], { merge: false }>(),
    db.from("categories").select("id, name").order("position"),
  ]);
  if (courses.error) throw new Error(courses.error.message);
  const shown = courses.data.filter(view.has);
  return (
    <div className="space">
      <Heading action={<div className="flex flex-wrap items-start gap-3"><NewCourse base={base} categories={(categories.data ?? []).map((c) => [c.id, c.name.fr])} /><ImportCourse base={base} /></div>}>Formations</Heading>
      <nav aria-label="État" className="mb-6 flex flex-wrap gap-x-7 text-lg">
        {views.map((v) => (
          <Link key={v.key} href={`${base}/formations${v.key && `?vue=${v.key}`}`} aria-current={v === view ? "page" : undefined}
            className="inline-flex min-h-11 items-center border-b-4 border-transparent text-body transition-colors hover:text-brand aria-[current=page]:border-brand aria-[current=page]:font-semibold aria-[current=page]:text-ink">{v.label} {courses.data.filter(v.has).length}</Link>
        ))}
      </nav>
      {shown.length === 0 && <p className="letter">{view.empty}</p>}
      <ul className="flex flex-col gap-3">
        {shown.map((course, i) => {
          const lessons = course.modules.flatMap((m) => m.lessons);
          const silent = withoutVideo(course.modules);
          const ready = lessons.filter((l) => l.is_ready).length;
          const students = course.enrollments[0]?.count ?? 0;
          return (
            <li key={course.id} className="arrive [animation-fill-mode:backwards]" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
              <Link href={`${base}/formations/${course.id}`} className="group block bg-soft p-5 transition-colors hover:bg-ink hover:text-white sm:p-7">
                <span className="block text-[7vw] leading-none font-bold tracking-[-0.04em] sm:text-4xl">{course.title}</span>
                <span className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-serif text-lg text-body group-hover:text-white">
                  <span>{course.price_htg === 0 ? "Gratuit" : formatPrice(course.price_htg)}</span>
                  <span>{students} étudiant{students > 1 && "s"}</span>
                  <span className={ready === 0 ? "font-semibold text-brand group-hover:text-white" : ""}>{lessons.length === 0 ? "Aucune leçon" : `Leçons prêtes : ${ready} sur ${lessons.length}`}</span>
                  {silent > 0 && <span className="font-semibold text-brand group-hover:text-white">Modules sans vidéo : {silent} sur {course.modules.length}</span>}
                </span>
                {lessons.length > 0 && <span aria-hidden className="mt-4 block h-1 bg-line group-hover:bg-white/30"><span className="block h-full bg-brand" style={{ width: `${(ready / lessons.length) * 100}%` }} /></span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
