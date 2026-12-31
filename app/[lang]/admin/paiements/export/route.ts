import { csv } from "@/lib/csv";
import { getPayments } from "@/lib/payments";

/** Tous les paiements dans un fichier lisible par Excel et Google Sheets. */
export async function GET() {
  const payments = await getPayments(1000);
  return csv("paiements-ayiti-digital", [["Date", "Étudiant", "Formation", "Montant HTG", "Moyen", "Numéro", "État"], ...payments.map((p) => [p.date, p.student, p.course, p.amount, p.method, p.reference, p.state])]);
}
