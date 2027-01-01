import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { ImportProgress } from "@/components/admin/import-course";
import { getStaff } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };

export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  const staff = await getStaff();
  if (!staff) notFound();
  return (
    <div className="flex-1 pb-20 lg:grid lg:grid-cols-[16rem_1fr] lg:pb-0">
      <AdminNav lang={await getLang(params)} team={staff.roles.includes("super_admin")} />
      <main className="min-w-0 overflow-x-clip">{children}</main>
      <ImportProgress />
    </div>
  );
}
