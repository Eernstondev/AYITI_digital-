import Link from "next/link";
import { notFound } from "next/navigation";
import { LearningList } from "@/components/student/learning";
import { ProfileForm } from "@/components/student/profile-form";
import { Results } from "@/components/student/results";
import { signOut } from "@/lib/actions/auth";
import { getEnrolledCourses } from "@/lib/courses";
import { getLang, getMessages } from "@/lib/i18n";
import { getLearning, getProfile } from "@/lib/learning";

const sections = ["formations", "resultats", "certificats", "profil"] as const;
type Section = (typeof sections)[number];

export default async function StudentSection({ params }: PageProps<"/[lang]/espace/[section]">) {
  const section = (await params).section as Section;
  if (!sections.includes(section)) notFound();
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.space;
  const items = section === "formations" || section === "resultats" ? await getLearning() : [];
  const profile = section === "profil" ? await getProfile() : null;
  const open = items.map(({ course }) => course).filter((course) => getEnrolledCourses().includes(course));

  return (
    <>
      <h1 className="mb-8 text-3xl">{{ formations: t.courses, resultats: t.results, certificats: t.certificates, profil: t.profile }[section]}</h1>
      {section === "formations" && (
        <div className="flex flex-col items-start gap-8">
          <div className="w-full"><LearningList items={items} lang={lang} t={t} /></div>
          {items.length > 0 && <Link href={`/${lang}/formations`} className="btn-line">{t.browse}</Link>}
        </div>
      )}
      {section === "resultats" && (open.length ? <Results t={t} courses={open} /> : <p className="card p-6 text-body">{t.noResults}</p>)}
      {section === "certificats" && <p className="card p-6 text-body">{t.noCertificate}</p>}
      {profile && (
        <div className="card max-w-xl p-6">
          <ProfileForm m={{ auth: m.auth, space: t }} lang={lang} profile={profile} />
          <form action={signOut.bind(null, lang)} className="mt-6"><button className="btn-line w-full">{t.signOut}</button></form>
        </div>
      )}
    </>
  );
}
