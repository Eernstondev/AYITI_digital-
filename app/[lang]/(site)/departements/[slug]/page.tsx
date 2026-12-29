import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseList } from "@/components/courses/course-list";
import { PageIntro } from "@/components/layout/page-intro";
import { RedBar } from "@/components/layout/red-bar";
import { getAllCourses } from "@/lib/courses";
import { departments } from "@/lib/departments";
import { getLang, getMessages } from "@/lib/i18n";

type Props = PageProps<"/[lang]/departements/[slug]">;

export function generateStaticParams() {
  return departments.map(({ slug }) => ({ slug }));
}

async function load(params: Props["params"]) {
  const lang = await getLang(params);
  const { slug } = await params;
  const index = departments.findIndex((d) => d.slug === slug);
  if (index < 0) notFound();
  return { lang, department: departments[index], next: departments[(index + 1) % departments.length], m: getMessages(lang) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { department, m } = await load(params);
  return { title: department.name, description: m.departments.items[department.slug].intro };
}

export default async function DepartmentPage({ params }: Props) {
  const { lang, department, next, m } = await load(params);
  const t = m.departments;
  const item = t.items[department.slug];
  const courses = (await getAllCourses()).filter((c) => department.categories.includes(c.category)).sort((a, b) => Number(b.ready) - Number(a.ready)).slice(0, 6);

  return (
    <>
      <PageIntro title={department.name} text={item.intro} />
      <div className="inset pt-10 sm:pt-14">
        <div className="letter flex flex-col gap-[1em]">
          {item.work.map((w) => <p key={w.title}><strong className="font-semibold">{w.title}.</strong> {w.text}</p>)}
        </div>
        <section className="py-16 sm:py-24">
          <span aria-hidden className="mark" />
          <h2 className="mt-8 mb-8 text-2xl sm:text-3xl">{t.courses}</h2>
          <CourseList courses={courses} lang={lang} m={m} />
          <p className="mt-8 text-sm text-body">{m.demo.banner}</p>
        </section>
      </div>
      <RedBar href={`/${lang}/departements/${next.slug}`} label={t.next} text={next.name} />
      <div className="h-16 sm:h-24" />
    </>
  );
}
