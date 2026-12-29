import type { Metadata } from "next";
import Link from "next/link";
import { CourseCover } from "@/components/motion/open-course";
import { StudentNav } from "@/components/student/student-nav";
import { getTeam } from "@/lib/admin";
import { getLang, getMessages } from "@/lib/i18n";

export const metadata: Metadata = { robots: { index: false } };

export default async function StudentLayout({ children, params }: LayoutProps<"/[lang]/espace">) {
  const lang = await getLang(params);
  const roles = (await getTeam())?.roles ?? [];
  const t = getMessages(lang).space;
  return (
    <div className="flex-1 pb-20 lg:grid lg:grid-cols-[16rem_1fr] lg:pb-0">
      <StudentNav lang={lang} t={t} />
      <main className="min-w-0 overflow-x-clip">
        {roles.length > 0 && (
          <p className="flex flex-wrap gap-x-7 bg-ink px-5 text-white lg:px-10 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a:hover]:underline [&_:focus-visible]:outline-white">
            {roles.includes("instructor") && <Link href={`/${lang}/formateur`}>{t.teach}</Link>}
            {roles.some((role) => role !== "instructor") && <Link href={`/${lang}/admin`}>{t.manage}</Link>}
          </p>
        )}
        {children}
      </main>
      <CourseCover />
    </div>
  );
}
