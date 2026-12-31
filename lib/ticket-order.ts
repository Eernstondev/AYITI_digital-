import { cookies } from "next/headers";
import type { Lang } from "./langs";
import { seal, tranzakKeys, unseal } from "./tranzak";

// Ticket en cours de paiement : gardé dans un cookie signé par le serveur.
const NAME = "ayd-ticket";
export type TicketOrder = { code: string; transaction: string; slug: string; lang: Lang; created: number };

export async function readTicketOrder() {
  const keys = tranzakKeys();
  return keys && unseal<TicketOrder>((await cookies()).get(NAME)?.value, keys.secret);
}
export async function clearTicketOrder() {
  (await cookies()).delete(NAME);
}
export async function saveTicketOrder(order: TicketOrder) {
  const keys = tranzakKeys();
  if (!keys) return;
  (await cookies()).set(NAME, seal(order, keys.secret), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86_400 });
}
