import { DepartmentList } from "@/components/department-list";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function DepartmentsPage({ params }: PageProps<"/[lang]/departements">) {
  const lang = await getLang(params);
  const t = getMessages(lang).departments;
  return (
    <>
      <PageIntro title={t.title} text={t.text} />
      <div className="inset pt-16 pb-20 sm:pt-24 sm:pb-28"><DepartmentList lang={lang} items={t.items} /></div>
    </>
  );
}
