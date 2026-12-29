import { type NextRequest, NextResponse } from "next/server";
import { readOrder } from "@/lib/orders";

/** Le client a annulé : il revient au choix du moyen de paiement. */
export async function GET(request: NextRequest) {
  const order = await readOrder();
  const path = order ? `/${order.lang}/formations/${order.slug}/achat?paiement=annule` : "/formations";
  return NextResponse.redirect(new URL(path, request.url));
}
