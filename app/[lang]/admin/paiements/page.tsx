import { Heading, Table } from "@/components/admin/parts";
import { formatDate, providers, requireStaff } from "@/lib/admin";
import { formatPrice } from "@/lib/format";

const LIMIT = 200;
const states = { pending: "À vérifier", approved: "Payé", rejected: "Refusé", refunded: "Remboursé" };
type Row = { reference: string; provider: keyof typeof providers; status: keyof typeof states; created_at: string; order: { user_id: string; amount_htg: number; course: { title: string } | null } };

export default async function AdminPayments() {
  const db = await requireStaff();
  const { data, error } = await db.from("payments").select("reference, provider, status, created_at, order:orders(user_id, amount_htg, course:courses(title))")
    .order("created_at", { ascending: false }).limit(LIMIT).overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(error.message);
  const { data: people } = await db.from("profiles").select("id, first_name, last_name").in("id", [...new Set(data.map((p) => p.order.user_id))]);
  const name = (id: string) => { const p = people?.find((one) => one.id === id); return p ? `${p.first_name} ${p.last_name}`.trim() : ""; };
  return (
    <>
      <Heading>Paiements</Heading>
      <p className="mb-8 max-w-2xl text-body">Tranzak confirme les paiements tout seul. « À vérifier » veut dire qu&apos;une commande a été payée deux fois : remboursez le second paiement depuis Tranzak.</p>
      <Table empty="Aucun paiement pour le moment." head={["Date", "Étudiant", "Formation", "Montant", "Moyen", "Numéro", "État"]} rows={data.map((p) => [
        formatDate(p.created_at), name(p.order.user_id), p.order.course?.title ?? "Abonnement", formatPrice(p.order.amount_htg), providers[p.provider], p.reference,
        <span key="state" className={p.status === "pending" ? "font-semibold text-brand" : ""}>{states[p.status]}</span>,
      ])} />
    </>
  );
}
