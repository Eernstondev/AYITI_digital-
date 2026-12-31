import Link from "next/link";
import { Greeting } from "@/components/home/greeting";
import { OpenCourse } from "@/components/motion/open-course";
import { getLang, getMessages } from "@/lib/i18n";
import { getLearning, getNewAnswers, getProfile, type Learning } from "@/lib/learning";

const isStarted = (item: Learning) => item.done.length < item.total;

/** Accueil de l'étudiant : la prochaine chose à faire, puis ses autres formations. */
export default async function StudentHome({ params }: PageProps<"/[lang]/espace">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.space;
  const [all, profile, answers] = await Promise.all([getLearning(), getProfile(), getNewAnswers()]);
  const count = (text: string, item: Learning) => text.replace("{done}", String(item.done.length)).replace("{total}", String(item.total));

  // Une formation sans leçon prête attend dans « Mes formations ».
  const items = all.filter(({ total }) => total > 0);
  // La formation suivie en dernier, sinon la plus récente.
  const main = items.filter(isStarted).toSorted((a, b) => b.seenAt.localeCompare(a.seenAt))[0] ?? items[0];
  const lesson = main && isStarted(main) ? main.resume : undefined;
  const others = items.filter((item) => item !== main);
  const course = main && `/${lang}/espace/cours/${main.course.slug}`;
  const next = !main ? { href: `/${lang}/formations`, label: all.length ? "" : t.empty, title: all.length ? t.browse : t.choose }
    : lesson ? { href: `${course}/${lesson.id}`, label: main.done.length ? t.nextLesson : t.firstLesson, title: lesson.title }
    : { href: course!, label: t.allDone, title: main.course.title };

  return (
    <div className="pt-10 pb-16 sm:pt-16">
      <h1 className="px-5 text-[15vw] leading-[0.95] tracking-[-0.05em] [overflow-wrap:anywhere] sm:text-[clamp(3.6rem,8vw,7rem)] lg:px-10">
        <Greeting morning={m.home.morning} evening={m.home.evening} />
        {profile?.first_name && <span className="block">{profile.first_name}.</span>}
      </h1>
      <OpenCourse href={next.href} className="unfold mt-9 ml-5 block bg-brand px-5 py-7 text-white transition-colors hover:bg-ink active:bg-ink sm:mt-12 sm:px-9 sm:py-10 lg:ml-10 focus-visible:-outline-offset-8 focus-visible:outline-white">
        {next.label && <span className="block font-serif text-xl sm:text-2xl">{next.label}</span>}
        <span className="mt-3 block text-[10.5vw] leading-none font-bold tracking-[-0.045em] text-balance [overflow-wrap:anywhere] sm:text-[clamp(2.8rem,5.5vw,5rem)]">{next.title.replace(/ ([?!:;»])/g, "\u00a0$1")}</span>
      </OpenCourse>
      <div className="px-5 lg:px-10">
        {main && lesson && (
          <p className="letter mt-8 text-pretty">
            <OpenCourse href={course!} className="link font-semibold">{main.course.title}</OpenCourse>{`. ${count(t.lessonsDone, main)}.`}
          </p>
        )}
        {answers.length > 0 && (
          <section className="mt-14 sm:mt-20">
            <span aria-hidden className="mark" />
            <h2 className="mt-8 mb-4 text-2xl sm:text-3xl">{m.questions.news}</h2>
            <ul className="letter">
              {answers.map((a) => <li key={a.lesson_id} className="py-1.5"><Link href={`/${lang}/espace/cours/${a.course_slug}/${a.lesson_id}`} className="link font-semibold">{a.lesson}</Link></li>)}
            </ul>
          </section>
        )}
        {others.length > 0 && (
          <section className="mt-14 sm:mt-20">
            <span aria-hidden className="mark" />
            <h2 className="mt-8 mb-4 text-2xl sm:text-3xl">{t.others}</h2>
            <ul className="letter">
              {others.map((item) => (
                <li key={item.course.id} className="py-1.5">
                  <OpenCourse href={`/${lang}/espace/cours/${item.course.slug}`} className="link font-semibold">{item.course.title}</OpenCourse>{". "}
                  {item.done.length === item.total ? t.allDone : `${count(t.lessonsDone, item)}.`}
                </li>
              ))}
            </ul>
          </section>
        )}
        {main && <Link href={`/${lang}/formations`} className="btn-line mt-12">{t.browse}</Link>}
      </div>
    </div>
  );
}
