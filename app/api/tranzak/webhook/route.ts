import { signatureOk, tranzakKeys } from "@/lib/tranzak";

/** Tranzak prévient ici qu'un paiement est terminé. Toute demande mal signée est refusée. */
export async function POST(request: Request) {
  const keys = tranzakKeys();
  if (!keys) return new Response(null, { status: 503 });

  const body = Buffer.from(await request.arrayBuffer());
  if (!signatureOk(body, request.headers.get("x-tranzak-signature"), keys.secret)) return new Response(null, { status: 403 });

  // Avec Supabase, la commande sera validée ici, une seule fois par transaction.
  const { event, data } = JSON.parse(body.toString());
  console.info("Tranzak", event, data?.transaction_id);
  return new Response(null, { status: 200 });
}
