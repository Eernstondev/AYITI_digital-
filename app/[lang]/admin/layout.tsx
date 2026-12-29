import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { getLang } from "@/lib/i18n";
import { getSession } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };

export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  const session = await getSession();
  const { data } = session ? await session.supabase.from("user_roles").select("role").eq("user_id", session.id).in("role", ["super_admin", "admin", "academic"]) : { data: null };
  if (!data?.length) notFound();
  return (
    <div className="flex-1 bg-soft lg:grid lg:grid-cols-[16rem_1fr]">
      <AdminNav lang={await getLang(params)} />
      <main className="min-w-0">
        <p className="border-b border-line bg-white px-5 py-2 text-sm text-body lg:px-10">Démonstration : données d&apos;exemple. Les changements disparaissent quand la page est rechargée.</p>
        <div className="mx-auto max-w-6xl px-5 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
