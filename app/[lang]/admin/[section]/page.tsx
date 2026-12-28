import { notFound } from "next/navigation";
import { CategoryManager } from "@/components/admin/category-manager";
import { CertificateManager } from "@/components/admin/certificate-manager";
import { CourseManager } from "@/components/admin/course-manager";
import { PaymentManager } from "@/components/admin/payment-manager";
import { Table } from "@/components/ui/table";
import { getAllCourses } from "@/lib/courses";
import { demoCertificates, demoPayments, demoStudents } from "@/lib/demo/admin";
import { categories } from "@/lib/demo/taxonomy";
import { getMessages } from "@/lib/i18n";

const titles = { formations: "Formations", categories: "Catégories", etudiants: "Étudiants", paiements: "Paiements", certificats: "Certificats" };
type Section = keyof typeof titles;

export function generateStaticParams() {
  return Object.keys(titles).map((section) => ({ section }));
}

export default async function AdminSection({ params }: PageProps<"/[lang]/admin/[section]">) {
  const section = (await params).section as Section;
  if (!(section in titles)) notFound();
  const m = getMessages("fr");
  const rows = getAllCourses().map((c) => ({ slug: c.slug, title: c.title, category: m.categories[c.category], price: c.price }));

  return (
    <>
      <h1 className="mb-8 text-3xl">{titles[section]}</h1>
      {section === "formations" && <CourseManager courses={rows} />}
      {section === "categories" && <CategoryManager initial={categories.map((c) => m.categories[c])} />}
      {section === "etudiants" && <Table head={["Nom", "Pays", "Formations", "Inscription"]} rows={demoStudents.map((s) => [s.name, s.country, s.courses, s.joined])} />}
      {section === "paiements" && <PaymentManager initial={demoPayments} />}
      {section === "certificats" && <CertificateManager initial={demoCertificates} />}
    </>
  );
}
