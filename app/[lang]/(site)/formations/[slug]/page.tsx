import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDuration, formatPrice } from "@/lib/format";
import { getAllSlugs, getCourse } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/formations/[slug]">): Promise<Metadata> {
  const course = getCourse((await params).slug);
  return course ? { title: course.title, description: course.summary } : {};
}

export default async function CoursePage({ params }: PageProps<"/[lang]/formations/[slug]">) {
  const { slug } = await params;
  const lang = await getLang(params);
  const course = getCourse(slug);
  if (!course) notFound();

  const m = getMessages(lang);
  const t = m.course;
  const lessons = course.modules.reduce((n, mod) => n + mod.lessons.length, 0);
  const free = course.price === 0;
  const facts = [
    [t.level, m.levels[course.level]],
    [t.duration, formatDuration(course.hours)],
    [t.language, m.languages[course.language]],
    [t.certificate, course.certification === "exam" ? t.byExam : t.byProgress],
  ];
  const action = (
    <Link href={free && lessons ? `/${lang}/espace/cours/${slug}` : `/${lang}/inscription`} className="btn w-full">{free ? t.enroll : t.buy}</Link>
  );
  const row = (title: string, content: React.ReactNode) => (
    <section className="grid gap-4 border-t border-line py-10 md:grid-cols-[1fr_2.2fr] md:gap-12">
      <h2 className="text-2xl">{title}</h2>
      <div className="text-lg leading-relaxed text-body">{content}</div>
    </section>
  );

  return (
    <>
      <div className="bg-sky">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.7fr_1fr] lg:gap-20 lg:py-24">
        <div>
          <h1 className="title">{course.title}</h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-body">{course.description}</p>
        </div>
        <div>
          <p className="mb-5 font-head text-3xl font-medium tracking-tight">{free ? t.free : formatPrice(course.price)}</p>
          <div className="hidden lg:block">{action}</div>
          <dl className="mt-6">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-t border-navy/15 py-3"><dt className="text-body">{label}</dt><dd className="text-right">{value}</dd></div>
            ))}
          </dl>
          {!free && <p className="mt-3 text-sm text-body">{t.lifetime} {m.demo.banner}</p>}
        </div>
      </div>
      </div>
      {course.image && <div className="relative h-80 lg:h-[30rem]"><Image src={course.image} alt="" fill sizes="100vw" className="object-cover" /></div>}
      <div className="wrap pt-6 pb-20 *:first:border-0">
        {row(t.objectives, <ul className="flex flex-col gap-2 text-navy">{course.objectives.map((o) => <li key={o}>{o}</li>)}</ul>)}
        {row(t.skills, course.skills.join(", "))}
        {row(t.programme, lessons === 0 ? t.programmeSoon : course.modules.map((mod, i) => (
          <details key={mod.title} open={i === 0} className="border-b border-line py-4 first:pt-0 last:border-0">
            <summary className="font-medium text-navy ">{mod.title}</summary>
            <ol className="mt-2 flex list-decimal flex-col gap-1 pl-9">{mod.lessons.map((l) => <li key={l.id}>{l.title}</li>)}</ol>
          </details>
        )))}
        {row(t.prerequisites, course.prerequisites)}
        {row(t.instructor, course.instructor ?? t.instructorSoon)}
        {row(t.certification, <>{course.certification === "exam" ? t.examRule : t.progressRule} {t.notDiploma}</>)}
      </div>
      <div className="sticky bottom-0 border-t border-line bg-white p-3 lg:hidden">{action}</div>
    </>
  );
}
