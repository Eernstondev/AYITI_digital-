import Link from "next/link";
import { Heading, Table } from "@/components/admin/parts";
import { Revoke } from "@/components/admin/revoke";
import { formatDate, requireStaff } from "@/lib/admin";

export default async function AdminCertificates() {
  const { data, error } = await (await requireStaff()).from("certificates").select("number, student_name, course_title, issued_at, revoked_at").order("issued_at", { ascending: false }).limit(200);
  if (error) throw new Error(error.message);
  return (
    <div className="space">
      <Heading>Certificats</Heading>
      <Table empty="Aucun certificat pour le moment." head={["Numéro", "Étudiant", "Formation", "Date", "État"]} rows={data.map((c) => [
        <Link key="number" href={`/fr/certificat/${c.number}`} className="link">{c.number}</Link>, c.student_name, c.course_title, formatDate(c.issued_at), c.revoked_at ? "Annulé" : <Revoke key="revoke" number={c.number} />,
      ])} />
    </div>
  );
}
