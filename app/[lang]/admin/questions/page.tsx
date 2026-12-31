import { QuestionsScreen } from "@/components/admin/screens/questions";
import { requireEditor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export default async function Page({ params }: PageProps<"/[lang]/admin/questions">) {
  return <QuestionsScreen {...await requireEditor(await getLang(params), "admin")} />;
}
