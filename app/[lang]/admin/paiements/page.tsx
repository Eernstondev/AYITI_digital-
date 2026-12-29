import Link from "next/link";
import { Heading, Table } from "@/components/admin/parts";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { getPayments } from "@/lib/payments";

export default async function AdminPayments({ params }: PageProps<"/[lang]/admin/paiements">) {
  const base = `/${await getLang(params)}/admin`;
  const payments = await getPayments(200);
  return (
    <div className="space">
      <Heading action={payments.length > 0 && <a href={`${base}/paiements/export`} download className="btn-line">Télécharger pour Excel</a>}>Paiements</Heading>
      <p className="letter mb-10">Tranzak confirme les paiements tout seul.{payments.some((p) => p.waiting) && " « À vérifier » veut dire qu'une commande a été payée deux fois : remboursez le second paiement depuis Tranzak."}</p>
      <Table empty="Aucun paiement pour le moment." head={["Date", "Étudiant", "Formation", "Montant", "Moyen", "Numéro", "État"]} rows={payments.map((p) => [
        p.date, <Link key="student" href={`${base}/etudiants/${p.user}`} className="link">{p.student}</Link>, p.course, formatPrice(p.amount), p.method, p.reference,
        <span key="state" className={p.waiting ? "font-semibold text-brand" : ""}>{p.state}</span>,
      ])} />
    </div>
  );
}
