import { Heading } from "@/components/admin/parts";
import { getWaiting, WaitingList } from "@/components/admin/screens/homework";
import { requireEditor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export default async function Page({ params }: PageProps<"/[lang]/formateur/devoirs">) {
  const editor = await requireEditor(await getLang(params), "formateur");
  return <div className="space"><Heading>Devoirs</Heading><WaitingList list={await getWaiting(editor)} base={editor.base} /></div>;
}
