import { type NextRequest, NextResponse } from "next/server";
import { readOrder } from "@/lib/orders";
import { readTicketOrder } from "@/lib/ticket-order";

/** Le client a annulé : il revient au choix du moyen de paiement. */
export async function GET(request: NextRequest) {
  const order = await readOrder();
  const ticket = await readTicketOrder();
  if (ticket && ticket.created > (order?.created ?? 0)) return NextResponse.redirect(new URL(`/${ticket.lang}/evenements/${ticket.slug}?paiement=annule`, request.url));
  const path = order ? `/${order.lang}/formations/${order.slug}/achat?paiement=annule` : "/formations";
  return NextResponse.redirect(new URL(path, request.url));
}
