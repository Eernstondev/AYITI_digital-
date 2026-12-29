import Link from "next/link";
import { notFound } from "next/navigation";
import { LearningList } from "@/components/student/learning";
import { ProfileForm } from "@/components/student/profile-form";
import { Results } from "@/components/student/results";
import { signOut } from "@/lib/actions/auth";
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
  const items = section === "profil" ? [] : await getLearning();
  const profile = section === "profil" ? await getProfile() : null;
  const earned = items.filter(({ certificate }) => certificate);
  const started = items.filter(({ total }) => total > 0);

  return (
    <div className="space">
      <h1 className="mb-10 text-[11vw] leading-none sm:text-6xl">{{ formations: t.courses, resultats: t.results, certificats: t.certificates, profil: t.profile }[section]}</h1>
      {section === "formations" && (
        <div className="flex flex-col items-start gap-8">
          <div className="w-full"><LearningList items={items} lang={lang} t={t} /></div>
          {items.length > 0 && <Link href={`/${lang}/formations`} className="btn-line">{t.browse}</Link>}
        </div>
      )}
      {section === "resultats" && (started.length ? <Results t={t} exam={m.exam.bestScore} items={started} /> : <p className="letter">{t.noResults}</p>)}
      {section === "certificats" && (earned.length === 0 ? <p className="letter">{t.noCertificate}</p> : (
        <ul className="flex flex-col gap-3">
          {earned.map(({ course, certificate }) => (
            <li key={course.id}>
              <Link href={`/${lang}/certificat/${certificate}`} className="block bg-ink p-6 text-white transition-colors hover:bg-brand sm:p-9">
                <span className="block text-[8vw] leading-none font-bold tracking-[-0.04em] sm:text-5xl">{course.title}</span>
                <span className="mt-4 block font-serif text-xl">{certificate}</span>
              </Link>
            </li>
          ))}
        </ul>
      ))}
      {profile && (
        <div className="max-w-lg">
          <ProfileForm m={{ auth: m.auth, space: t }} lang={lang} profile={profile} />
          <form action={signOut.bind(null, lang)} className="mt-6"><button className="btn-line w-full">{t.signOut}</button></form>
        </div>
      )}
    </div>
  );
}
