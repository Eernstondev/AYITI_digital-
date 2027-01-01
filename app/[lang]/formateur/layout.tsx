import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { ImportProgress } from "@/components/admin/import-course";
import { getInstructor } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Espace formateur", robots: { index: false } };

export default async function InstructorLayout({ children, params }: LayoutProps<"/[lang]/formateur">) {
  if (!(await getInstructor())) notFound();
  return (
    <div className="flex-1 pb-20 lg:grid lg:grid-cols-[16rem_1fr] lg:pb-0">
      <AdminNav lang={await getLang(params)} area="formateur" />
      <main className="min-w-0 overflow-x-clip">{children}</main>
      <ImportProgress />
    </div>
  );
}
