import Link from "next/link";
import { NewCourse } from "@/components/admin/new-course";
import { getWaiting, WaitingList } from "@/components/admin/screens/homework";
import { Greeting } from "@/components/home/greeting";
import { requireEditor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";
import { getProfile } from "@/lib/learning";

type Row = { id: string; title: string; is_published: boolean; submitted_at: string | null; modules: { lessons: { is_ready: boolean }[] }[] };

/** Accueil du formateur : les devoirs à corriger, puis ses cours. */
export default async function InstructorHome({ params }: PageProps<"/[lang]/formateur">) {
  const editor = await requireEditor(await getLang(params), "formateur");
  const { db, base, owner } = editor;
  const [profile, waiting, courses, categories, questions] = await Promise.all([
    getProfile(), getWaiting(editor),
    db.from("courses").select("id, title, is_published, submitted_at, modules(lessons(is_ready))").eq("instructor_id", owner!).is("archived_at", null).is("deleted_at", null).order("title").overrideTypes<Row[], { merge: false }>(),
    db.from("categories").select("id, name").order("position"),
    db.rpc("waiting_questions", { p_mine: true }),
  ]);
  const asked = Number(questions.data ?? 0);
  if (courses.error) throw new Error(courses.error.message);
  return (
    <div className="space">
      <h1 className="mb-12 text-[13vw] leading-[0.95] tracking-[-0.05em] [overflow-wrap:anywhere] sm:text-7xl"><Greeting morning="Bonjour," evening="Bonsoir," /><span className="block">{profile?.first_name}.</span></h1>
      {asked > 0 && <p className="letter mb-14"><Link href={`${base}/questions`} className="link font-semibold">{asked > 1 ? `${asked} questions` : "1 question"}</Link> sans réponse.</p>}
      {waiting.length > 0 && <section className="mb-14"><h2 className="mb-5 text-3xl">À corriger</h2><WaitingList list={waiting} base={base} /></section>}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-5"><h2 className="text-4xl">Mes cours</h2><NewCourse mine base={base} categories={(categories.data ?? []).map((c) => [c.id, c.name.fr])} /></div>
      {courses.data.length === 0 && <p className="letter">Vous n&apos;avez pas encore de cours. Créez le premier, puis ajoutez ses modules et ses leçons.</p>}
      <ul className="flex flex-col gap-3">
        {courses.data.map((course) => {
          const lessons = course.modules.flatMap((m) => m.lessons);
          return (
            <li key={course.id}>
              <Link href={`${base}/formations/${course.id}`} className={`block p-6 text-white transition-colors hover:bg-ink sm:p-9 ${course.is_published ? "bg-brand" : "bg-neutral-800"}`}>
                <span className="block text-[8vw] leading-none font-bold tracking-[-0.04em] [overflow-wrap:anywhere] sm:text-5xl">{course.title}</span>
                <span className="mt-4 block font-serif text-xl">{course.is_published ? "En ligne." : course.submitted_at ? "Proposé à la publication." : "Brouillon."} {lessons.length === 0 ? "Aucune leçon." : `Leçons prêtes : ${lessons.filter((l) => l.is_ready).length} sur ${lessons.length}.`}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
