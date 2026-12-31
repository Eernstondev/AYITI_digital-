import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/layout/page-intro";
import { paths } from "@/content/paths";
import { getAllCourses } from "@/lib/courses";
import { formatDuration, formatPrice } from "@/lib/format";
import { getLang, getMessages } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/parcours">): Promise<Metadata> {
  const { title, text } = getMessages(await getLang(params)).paths;
  return { title, description: text };
}

export default async function PathsPage({ params }: PageProps<"/[lang]/parcours">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const all = new Map((await getAllCourses()).map((course) => [course.slug, course]));
  const list = paths.map((path) => ({ ...path, courses: path.courses.flatMap((slug) => all.get(slug) ?? []) })).filter((path) => path.courses.length > 1);
  return (
    <>
      <PageIntro title={m.paths.title} text={m.paths.text} />
      <div className="inset pt-14 pb-20 sm:pt-20 sm:pb-28">
        {list.length === 0 && <p className="letter">{m.paths.empty}</p>}
        {list.map(({ id, courses, text }) => (
          <section key={id} id={id} className="mb-16 last:mb-0 sm:mb-24">
            <h2 className="text-[9vw] leading-none tracking-[-0.045em] text-balance sm:text-6xl">{text[lang].title}</h2>
            <p className="letter mt-4">{text[lang].text}</p>
            <ol className="mt-7 flex flex-col gap-2">
              {courses.map((course, i) => (
                <li key={course.slug}>
                  <Link href={`/${lang}/formations/${course.slug}`} className="group flex min-h-20 items-center gap-5 bg-soft px-5 py-4 transition-colors hover:bg-ink hover:text-white active:bg-ink active:text-white sm:px-7">
                    <span aria-hidden className="w-6 shrink-0 text-3xl font-bold text-brand group-hover:text-white">{i + 1}</span>
                    <span className="min-w-0"><strong className="block text-xl leading-snug">{course.title}</strong><span className="text-body group-hover:text-white">{m.levels[course.level]}, {formatDuration(course.hours)}, {course.price === 0 ? m.course.free : formatPrice(course.price)}</span></span>
                  </Link>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-lg">{m.paths.total.replace("{n}", String(courses.length)).replace("{hours}", formatDuration(courses.reduce((sum, c) => sum + c.hours, 0))).replace("{price}", formatPrice(courses.reduce((sum, c) => sum + c.price, 0)))}</p>
          </section>
        ))}
      </div>
    </>
  );
}
