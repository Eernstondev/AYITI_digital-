import type { Metadata } from "next";
import { StudentNav } from "@/components/student/student-nav";
import { getLang, getMessages } from "@/lib/i18n";

export const metadata: Metadata = { robots: { index: false } };

export default async function StudentLayout({ children, params }: LayoutProps<"/[lang]/espace">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  return (
    <div className="flex-1 bg-soft pb-20 lg:grid lg:grid-cols-[16rem_1fr] lg:pb-0">
      <StudentNav lang={lang} t={m.space} />
      <main className="min-w-0">
        <p className="border-b border-line bg-white px-5 py-2 text-sm text-body lg:px-10">{m.demo.space}</p>
        <div className="mx-auto max-w-5xl px-5 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
