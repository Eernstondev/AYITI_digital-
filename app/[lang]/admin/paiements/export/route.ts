import { getPayments } from "@/lib/payments";

// Un texte qui commence par = + - ou @ serait exécuté comme une formule par le tableur.
const cell = (value: string | number) => `"${String(value).replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;

/** Tous les paiements dans un fichier lisible par Excel et Google Sheets. */
export async function GET() {
  const payments = await getPayments(1000);
  const lines = [["Date", "Étudiant", "Formation", "Montant HTG", "Moyen", "Numéro", "État"], ...payments.map((p) => [p.date, p.student, p.course, p.amount, p.method, p.reference, p.state])];
  return new Response(`\ufeff${lines.map((line) => line.map(cell).join(";")).join("\r\n")}`, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="paiements-ayiti-digital.csv"', "cache-control": "no-store" },
  });
}
