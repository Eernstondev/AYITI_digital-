import Link from "next/link";
import { NewCourse } from "@/components/admin/new-course";
import { Heading } from "@/components/admin/parts";
import { requireStaff } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";

type Row = { id: string; title: string; price_htg: number; is_published: boolean; modules: { lessons: { is_ready: boolean }[] }[] };

export default async function AdminCourses({ params }: PageProps<"/[lang]/admin/formations">) {
  const base = `/${await getLang(params)}/admin`;
  const db = await requireStaff();
  const [courses, categories] = await Promise.all([
    db.from("courses").select("id, title, price_htg, is_published, modules(lessons(is_ready))").order("title").overrideTypes<Row[], { merge: false }>(),
    db.from("categories").select("id, name").order("position"),
  ]);
  if (courses.error) throw new Error(courses.error.message);
  return (
    <>
      <Heading action={<NewCourse base={base} categories={(categories.data ?? []).map((c) => [c.id, c.name.fr])} />}>Formations</Heading>
      <ul className="flex flex-col gap-2">
        {courses.data.map((course) => {
          const lessons = course.modules.flatMap((m) => m.lessons);
          const ready = lessons.filter((l) => l.is_ready).length;
          return (
            <li key={course.id}>
              <Link href={`${base}/formations/${course.id}`} className="group flex flex-col gap-1 bg-soft px-5 py-4 transition-colors hover:bg-ink hover:text-white sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <span className="text-xl font-bold tracking-[-0.02em]">{course.title}</span>
                <span className="flex shrink-0 flex-wrap gap-x-5 text-body group-hover:text-white">
                  <span>{course.price_htg === 0 ? "Gratuit" : formatPrice(course.price_htg)}</span>
                  <span className={ready === 0 ? "font-semibold text-brand group-hover:text-white" : ""}>{lessons.length === 0 ? "Aucune leçon" : `${ready} sur ${lessons.length} leçons prêtes`}</span>
                  <span>{course.is_published ? "Publiée" : "Brouillon"}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
