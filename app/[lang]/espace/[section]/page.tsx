import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoForm } from "@/components/forms/demo-form";
import { Field } from "@/components/forms/field";
import { MyCourses } from "@/components/student/my-courses";
import { Results } from "@/components/student/results";
import { getEnrolledCourses } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";

const sections = ["formations", "resultats", "certificats", "profil"] as const;
type Section = (typeof sections)[number];

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function StudentSection({ params }: PageProps<"/[lang]/espace/[section]">) {
  const section = (await params).section as Section;
  if (!sections.includes(section)) notFound();
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.space;
  const courses = getEnrolledCourses();

  return (
    <>
      <h1 className="mb-8 text-3xl">{{ formations: t.courses, resultats: t.results, certificats: t.certificates, profil: t.profile }[section]}</h1>
      {section === "formations" && (
        <div className="flex flex-col items-start gap-8">
          <div className="w-full"><MyCourses lang={lang} t={t} courses={courses} /></div>
          <Link href={`/${lang}/formations`} className="btn-line">{t.browse}</Link>
        </div>
      )}
      {section === "resultats" && <Results t={t} courses={courses} />}
      {section === "certificats" && <p className="card p-6 text-body">{t.noCertificate}</p>}
      {section === "profil" && (
        <div className="card max-w-xl p-6">
          <DemoForm submit={t.save} done={m.demo.notSaved}>
            <Field label={m.auth.firstName} name="first_name" autoComplete="given-name" required />
            <Field label={m.auth.lastName} name="last_name" autoComplete="family-name" required />
            <Field label={m.auth.country} name="country" defaultValue="Haïti" required />
          </DemoForm>
        </div>
      )}
    </>
  );
}
