import { HomeworkScreen } from "@/components/admin/screens/homework";
import { requireEditor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export default async function Page({ params }: PageProps<"/[lang]/formateur/devoirs/[id]">) {
  const lang = await getLang(params);
  return <HomeworkScreen {...await requireEditor(lang, "formateur")} id={(await params).id} />;
}
