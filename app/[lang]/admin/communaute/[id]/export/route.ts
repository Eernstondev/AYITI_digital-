import { notFound } from "next/navigation";
import { formatDate, requireStaff } from "@/lib/admin";
import { csv } from "@/lib/csv";
import { getTickets, ticketMethods } from "@/lib/tickets";

/** Liste des participants. */
export async function GET(_: Request, { params }: RouteContext<"/[lang]/admin/communaute/[id]/export">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const tickets = await getTickets(await requireStaff(), id);
  return csv("participants", [["Nom", "Prénom", "Téléphone", "E-mail", "Ticket", "Personnes", "Entrées", "Montant HTG", "Moyen", "Transaction", "État", "Date", "Code"], ...tickets.map((t) => [
    t.last_name, t.first_name, t.phone, t.email, t.type.name, t.people, t.entered, t.amount_htg, ticketMethods[t.method], t.transaction ?? "", t.status === "cancelled" ? "Annulé" : t.is_test ? "Essai, argent non reçu" : "Payé", formatDate(t.created_at), t.code,
  ])]);
}
