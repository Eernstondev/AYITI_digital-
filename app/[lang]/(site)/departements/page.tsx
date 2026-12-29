import { DepartmentList } from "@/components/department-list";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function DepartmentsPage({ params }: PageProps<"/[lang]/departements">) {
  const lang = await getLang(params);
  const t = getMessages(lang).departments;
  return (
    <>
      <PageIntro title={t.title} text={t.text} />
      <div className="wrap py-16 lg:py-24"><DepartmentList lang={lang} items={t.items} as="h2" /></div>
    </>
  );
}
