import { settlePayment } from "@/lib/settle";
import { signatureOk, tranzakKeys } from "@/lib/tranzak";

/** Tranzak prévient ici qu'un paiement est terminé. Toute demande mal signée est refusée. */
export async function POST(request: Request) {
  const keys = tranzakKeys();
  if (!keys) return new Response(null, { status: 503 });

  const body = Buffer.from(await request.arrayBuffer());
  if (!signatureOk(body, request.headers.get("x-tranzak-signature"), keys.secret)) return new Response(null, { status: 403 });

  const { event, data } = JSON.parse(body.toString());
  if (event !== "payment.success") return new Response(null, { status: 200 });
  // Une réponse d'erreur demande à Tranzak de réessayer plus tard.
  return new Response(null, { status: (await settlePayment(String(data?.transaction_id))) === "paid" ? 200 : 500 });
}
