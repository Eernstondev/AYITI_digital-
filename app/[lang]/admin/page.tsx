import Link from "next/link";
import { demoCertificates, demoPayments, demoStudents } from "@/lib/demo/admin";
import { countCourses } from "@/lib/courses";
import { getLang } from "@/lib/i18n";

export default async function AdminHome({ params }: PageProps<"/[lang]/admin">) {
  const lang = await getLang(params);
  const pending = demoPayments.filter((p) => p.status === "À vérifier").length;
  const cards = [
    ["formations", "Formations", countCourses()],
    ["etudiants", "Étudiants", demoStudents.length],
    ["paiements", "Paiements à vérifier", pending],
    ["certificats", "Certificats émis", demoCertificates.length],
  ] as const;
  return (
    <>
      <h1 className="mb-8 text-3xl">Vue d&apos;ensemble</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([slug, label, value]) => (
          <Link key={slug} href={`/${lang}/admin/${slug}`} className="card p-5 hover:border-brand">
            <span className="text-body">{label}</span>
            <strong className="mt-2 block font-head text-3xl">{value}</strong>
          </Link>
        ))}
      </div>
    </>
  );
}
