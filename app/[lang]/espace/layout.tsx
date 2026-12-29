import type { Metadata } from "next";
import { CourseCover } from "@/components/motion/open-course";
import { StudentNav } from "@/components/student/student-nav";
import { getLang, getMessages } from "@/lib/i18n";

export const metadata: Metadata = { robots: { index: false } };

export default async function StudentLayout({ children, params }: LayoutProps<"/[lang]/espace">) {
  const lang = await getLang(params);
  return (
    <div className="flex-1 pb-20 lg:grid lg:grid-cols-[16rem_1fr] lg:pb-0">
      <StudentNav lang={lang} t={getMessages(lang).space} />
      <main className="min-w-0 overflow-x-clip">{children}</main>
      <CourseCover />
    </div>
  );
}
