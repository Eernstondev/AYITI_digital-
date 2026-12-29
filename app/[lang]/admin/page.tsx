import Link from "next/link";
import { Heading } from "@/components/admin/parts";
import { requireStaff } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";

export default async function AdminHome({ params }: PageProps<"/[lang]/admin">) {
  const base = `/${await getLang(params)}/admin`;
  const db = await requireStaff();
  const count = { count: "exact", head: true } as const;
  const [sales, courses, students, waiting, empty] = await Promise.all([
    db.from("orders").select("amount_htg").eq("status", "paid"),
    db.from("courses").select("id", count).eq("is_published", true),
    db.from("profiles").select("id", count),
    db.from("payments").select("id", count).eq("status", "pending"),
    db.from("lessons").select("id", count).eq("is_ready", false),
  ]);
  const total = (sales.data ?? []).reduce((sum, o) => sum + o.amount_htg, 0);
  const cards = [
    ["formations", "Formations publiées", courses.count],
    ["formations", "Leçons à écrire", empty.count],
    ["etudiants", "Comptes", students.count],
    ["paiements", "Paiements à vérifier", waiting.count],
  ] as const;
  return (
    <>
      <Heading>Vue d&apos;ensemble</Heading>
      <Link href={`${base}/paiements`} className="block bg-brand p-6 text-white transition-colors hover:bg-ink sm:p-9">
        <span className="text-lg">{sales.data?.length ?? 0} vente{(sales.data?.length ?? 0) > 1 && "s"}</span>
        <strong className="mt-1 block text-[11vw] leading-none tracking-[-0.045em] sm:text-7xl">{formatPrice(total)}</strong>
      </Link>
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(([slug, label, value]) => (
          <Link key={label} href={`${base}/${slug}`} className="bg-soft p-5 transition-colors hover:bg-ink hover:text-white">
            <strong className="block text-4xl tracking-[-0.03em]">{value ?? "?"}</strong><span className="mt-2 block">{label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
