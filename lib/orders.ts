import { cookies } from "next/headers";
import type { Lang } from "./langs";
import { type Method, seal, tranzakKeys, unseal } from "./tranzak";

// Paiement en cours : le navigateur garde son numéro dans un cookie signé par le serveur.
const NAME = "ayd-order";

export type PendingOrder = { order: string; transaction: string; slug: string; lang: Lang; method: Method; url: string; created: number };

export async function readOrder() {
  const cookie = (await cookies()).get(NAME)?.value;
  const keys = tranzakKeys();
  return keys && unseal<PendingOrder>(cookie, keys.secret);
}

export async function saveOrder(order: PendingOrder) {
  const keys = tranzakKeys();
  if (!keys) return;
  (await cookies()).set(NAME, seal(order, keys.secret), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86_400,
  });
}
