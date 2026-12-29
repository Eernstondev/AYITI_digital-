import { type NextRequest, NextResponse } from "next/server";
import { readOrder } from "@/lib/orders";
import { settlePayment } from "@/lib/settle";
import { signatureOk, tranzakKeys } from "@/lib/tranzak";

/** Retour du client après MonCash ou NatCash. Ce passage ne prouve rien : le paiement est toujours contrôlé. */
export async function GET(request: NextRequest) {
  const keys = tranzakKeys();
  const query = request.url.split("?")[1] ?? "";
  const cut = query.lastIndexOf("&signature=");
  if (!keys || cut < 0 || !signatureOk(query.slice(0, cut), query.slice(cut + 11), keys.secret)) return new NextResponse(null, { status: 403 });

  const id = request.nextUrl.searchParams.get("transaction_id") ?? "";
  const order = await readOrder();
  if (order?.transaction === id) return NextResponse.redirect(new URL(`/${order.lang}/formations/${order.slug}/achat?paiement=retour`, request.url));

  // Retour dans un autre navigateur : la formation est ouverte, l'étudiant la trouve en se connectant.
  await settlePayment(id);
  return NextResponse.redirect(new URL("/espace", request.url));
}
