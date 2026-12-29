import { cookies } from "next/headers";
import type { Lang } from "./langs";
import { type Method, seal, tranzakKeys, unseal } from "./tranzak";

// En attendant Supabase, la commande et les achats sont dans des cookies signés par le serveur.
const ORDER = "ayd-order";
const PURCHASES = "ayd-purchases";
const DAY = 86_400;

export type Order = {
  reference: string; transaction: string; slug: string; lang: Lang; price: number;
  method: Method; name: string; url: string; created: number;
};
export type Purchase = { slug: string; transaction: string; amount: number; method: string; name: string; date: string };

async function read<T>(name: string) {
  // Lire les cookies en premier : la page est ainsi calculée à chaque visite, jamais à la compilation.
  const cookie = (await cookies()).get(name)?.value;
  const keys = tranzakKeys();
  return keys && unseal<T>(cookie, keys.secret);
}
async function write(name: string, value: unknown, maxAge: number) {
  const keys = tranzakKeys();
  if (!keys) return;
  (await cookies()).set(name, seal(value, keys.secret), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge,
  });
}

export const readOrder = () => read<Order>(ORDER);
export const saveOrder = (order: Order) => write(ORDER, order, DAY);
export const readPurchases = async () => (await read<Purchase[]>(PURCHASES)) ?? [];

/** Ajoute un achat une seule fois, même si le paiement est confirmé plusieurs fois. */
export async function addPurchase(purchase: Purchase) {
  const purchases = await readPurchases();
  if (purchases.some((p) => p.transaction === purchase.transaction)) return;
  await write(PURCHASES, [purchase, ...purchases.filter((p) => p.slug !== purchase.slug)].slice(0, 12), 365 * DAY);
}
