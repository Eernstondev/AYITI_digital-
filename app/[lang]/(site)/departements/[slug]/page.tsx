import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseList } from "@/components/courses/course-list";
import { PageIntro } from "@/components/layout/page-intro";
import { getCourse } from "@/lib/courses";
import { departments } from "@/lib/demo/taxonomy";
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
  const courses = department.courses.map(getCourse).filter((c) => c !== undefined);

  return (
    <>
      <PageIntro title={department.name} text={item.intro} tint={department.tint} />
      <div className="wrap pt-12 lg:pt-16">
        <dl className="border-b border-line *:first:border-0">
          {item.work.map((w) => (
            <div key={w.title} className="grid gap-1.5 border-t border-line py-8 md:grid-cols-[1fr_1.6fr] md:gap-12">
              <dt className="font-head text-xl font-medium tracking-tight">{w.title}</dt>
              <dd className="text-lg leading-relaxed text-body">{w.text}</dd>
            </div>
          ))}
        </dl>
        <section className="pt-24">
          <h2 className="mb-10 text-3xl">{t.courses}</h2>
          <CourseList courses={courses} lang={lang} m={m} />
          <p className="mt-6 text-sm text-body">{m.demo.banner}</p>
        </section>
        <p className="py-24 text-body">{t.next}<br /><Link href={`/${lang}/departements/${next.slug}`} className="link mt-1 inline-block font-head text-2xl font-medium tracking-tight">{next.name}</Link></p>
      </div>
    </>
  );
}
