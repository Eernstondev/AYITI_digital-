import { PreviewScreen } from "@/components/admin/screens/lesson";
import { requireEditor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export default async function Page({ params }: PageProps<"/[lang]/formateur/lecons/[id]/apercu">) {
  const lang = await getLang(params);
  return <PreviewScreen {...await requireEditor(lang, "formateur")} id={(await params).id} lang={lang} />;
}
