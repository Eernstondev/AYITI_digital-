import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { getStaff } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };

export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  if (!(await getStaff())) notFound();
  return (
    <div className="flex-1 lg:grid lg:grid-cols-[15rem_1fr]">
      <AdminNav lang={await getLang(params)} />
      <main className="mx-auto w-full max-w-5xl min-w-0 px-5 py-8 sm:py-12 lg:px-10">{children}</main>
    </div>
  );
}
