import type { Grading } from "@/lib/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/layout/page-intro";
import { RedBar } from "@/components/layout/red-bar";
import { JsonLd } from "@/components/ui/json-ld";
import { formatDuration, formatPrice } from "@/lib/format";
import { getAllSlugs, getCourse } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/formations/[slug]">): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  return course ? { title: course.title, description: course.summary } : {};
}

export default async function CoursePage({ params }: PageProps<"/[lang]/formations/[slug]">) {
  const { slug } = await params;
  const lang = await getLang(params);
  const course = await getCourse(slug);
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
  const section = (title: string, content: React.ReactNode) => (
    <section className="mb-12 last:mb-0 sm:mb-16">
      <h2 className="mb-3 text-2xl sm:text-3xl">{title}</h2>
      <div className="letter">{content}</div>
    </section>
  );

  return (
    <>
      <JsonLd data={{
        "@type": "Course", name: course.title, description: course.summary, inLanguage: course.language, url: `${siteUrl}/${lang}/formations/${slug}`,
        provider: { "@type": "EducationalOrganization", name: "AYITI DIGITAL", url: siteUrl },
        offers: { "@type": "Offer", price: course.price, priceCurrency: "HTG", category: free ? "Free" : "Paid" },
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${Math.round(course.hours)}H` },
      }} />
      <PageIntro title={course.title} text={course.description} />
      <div className="mt-10 sm:mt-14">
        {course.ready
          ? <RedBar href={`/${lang}/formations/${slug}/achat`} label={free ? t.enroll : t.buy} text={free ? t.free : formatPrice(course.price)} />
          : <RedBar label={t.soonText} text={t.soon} />}
      </div>
      {!free && course.ready && <div className="inset mt-5"><p className="max-w-lg text-sm leading-relaxed text-body">{t.lifetime}</p></div>}
      <div className="inset pt-14 pb-20 sm:pt-20 sm:pb-28">
        <dl className="letter mb-14 sm:mb-20">
          {facts.map(([label, value]) => <div key={label} className="flex gap-2"><dt className="text-body">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
        </dl>
        {section(t.objectives, <ul className="flex flex-col gap-1">{course.objectives.map((o) => <li key={o}>{o}</li>)}</ul>)}
        {section(t.skills, course.skills.join(", "))}
        {section(t.programme, lessons === 0 ? t.programmeSoon : course.modules.map((mod) => (
          <div key={mod.id} className="mt-6 first:mt-0">
            <h3 className="font-serif font-semibold tracking-normal">{mod.title}</h3>
            <ul className="text-body">{mod.lessons.map((l) => <li key={l.id}>{l.title}</li>)}</ul>
          </div>
        )))}
        {section(t.prerequisites, course.prerequisites)}
        {course.instructor && section(t.instructor, course.instructor)}
        {section(t.certification, <>{course.grading ? t.gradeRule.replace(/\{(quiz|exercise|project|exam)\}/g, (_, part: keyof Grading) => String(course.grading![part])).replace("{pass}", String(course.passPercent)) : course.certification === "exam" ? t.examRule.replace("{pass}", String(course.passPercent)) : t.progressRule} {t.notDiploma}</>)}
      </div>
    </>
  );
}
