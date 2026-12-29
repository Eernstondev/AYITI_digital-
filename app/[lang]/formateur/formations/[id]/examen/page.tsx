import { ExamScreen } from "@/components/admin/screens/exam";
import { requireEditor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export default async function Page({ params }: PageProps<"/[lang]/formateur/formations/[id]/examen">) {
  const lang = await getLang(params);
  return <ExamScreen {...await requireEditor(lang, "formateur")} id={(await params).id} />;
}
