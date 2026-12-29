import { LearningList } from "@/components/student/learning";
import { getLang, getMessages } from "@/lib/i18n";
import { getLearning, getProfile } from "@/lib/learning";

export default async function StudentHome({ params }: PageProps<"/[lang]/espace">) {
  const lang = await getLang(params);
  const t = getMessages(lang).space;
  const [items, profile] = await Promise.all([getLearning(), getProfile()]);
  return (
    <div className="space">
      <h1 className="mb-2 text-[11vw] leading-none sm:text-6xl">{profile?.first_name ? t.helloName.replace("{name}", profile.first_name) : t.hello}</h1>
      <p className="mb-10 font-serif text-xl text-body">{t.welcome}</p>
      <LearningList items={items} lang={lang} t={t} />
    </div>
  );
}
