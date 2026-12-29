import { LessonScreen } from "@/components/admin/screens/lesson";
import { requireEditor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export default async function Page({ params }: PageProps<"/[lang]/formateur/lecons/[id]">) {
  const lang = await getLang(params);
  return <LessonScreen {...await requireEditor(lang, "formateur")} id={(await params).id} />;
}
