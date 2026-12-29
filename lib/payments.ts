import { formatDate, providers, requireStaff } from "./admin";

const states = { pending: "À vérifier", approved: "Payé", rejected: "Refusé", refunded: "Remboursé" };
type Row = { reference: string; provider: keyof typeof providers; status: keyof typeof states; created_at: string; order: { user_id: string; amount_htg: number; course: { title: string } | null } };

/** Paiements du plus récent au plus ancien, prêts à afficher ou à télécharger. */
export async function getPayments(limit: number) {
  const db = await requireStaff();
  const { data, error } = await db.from("payments").select("reference, provider, status, created_at, order:orders(user_id, amount_htg, course:courses(title))")
    .order("created_at", { ascending: false }).limit(limit).overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(error.message);
  const ids = [...new Set(data.map((p) => p.order.user_id))];
  const names = new Map<string, string>();
  for (let i = 0; i < ids.length; i += 100) {
    const { data: people } = await db.from("profiles").select("id, first_name, last_name").in("id", ids.slice(i, i + 100));
    for (const p of people ?? []) names.set(p.id, `${p.first_name} ${p.last_name}`.trim());
  }
  return data.map((p) => ({
    date: formatDate(p.created_at), user: p.order.user_id, student: names.get(p.order.user_id) || "Sans nom", course: p.order.course?.title ?? "Abonnement",
    amount: p.order.amount_htg, method: providers[p.provider], reference: p.reference, state: states[p.status], waiting: p.status === "pending",
  }));
}
