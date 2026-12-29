import { createHmac, timingSafeEqual } from "node:crypto";

// Serveur uniquement. Documentation : https://docs.tranzak.co
const API = "https://api.tranzak.co/api/gateway/v1";

export const methods = ["moncash", "natcash"] as const;
export type Method = (typeof methods)[number];

export type Payment = {
  transaction_id: string;
  amount: string;
  currency: string;
  status: "pending" | "processing" | "completed" | "failed";
  payment_method: string;
  reference: string | null;
  customer?: { name: string | null };
  completed_at: string | null;
  metadata: Record<string, unknown> | null;
};
type Created = { transaction_id: string; amount: string; currency: string; payment_url?: string; simulated?: boolean };

/** Clés du serveur : tk_test_ pour les essais, tk_live_ pour les vrais paiements.
 * Sur le site en ligne, une clé d'essai est refusée : un paiement simulé y ouvrirait une vraie formation. */
export function tranzakKeys() {
  const key = process.env.TRANZAK_API_KEY?.trim();
  const secret = process.env.TRANZAK_WEBHOOK_SECRET?.trim();
  const wanted = process.env.VERCEL_ENV === "production" ? "tk_live_" : "tk_";
  return key?.startsWith(wanted) && secret ? { key, secret } : null;
}

async function call<T>(path: string, body?: object): Promise<T | null> {
  const keys = tranzakKeys();
  if (!keys) return null;
  try {
    const response = await fetch(`${API}${path}`, {
      method: body ? "POST" : "GET",
      headers: { "X-Api-Key": keys.key, "Content-Type": "application/json", Accept: "application/json" },
      body: body && JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    const json = await response.json();
    if (response.ok && json.success) return json as T;
    console.error("Tranzak", response.status, json.error ?? json.message);
  } catch (error) {
    console.error("Tranzak injoignable", error instanceof Error ? error.name : error);
  }
  return null;
}

export const createPayment = (body: {
  amount: number;
  payment_method: Method;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  reference: string;
  description: string;
  metadata: Record<string, string>;
}) => call<Created>("/payments", { ...body, currency: "HTG" });

export async function readPayment(id: string) {
  return (await call<{ data: Payment }>(`/payments/${encodeURIComponent(id)}`))?.data ?? null;
}

/** Demande à Tranzak d'interroger MonCash ou NatCash, puis relit le paiement. */
export async function verifyPayment(id: string) {
  const payment = await readPayment(id);
  if (!payment || payment.status === "completed" || payment.status === "failed") return payment;
  await call(`/payments/${encodeURIComponent(id)}/verify`, {});
  return readPayment(id);
}

const hmac = (message: string | Buffer, secret: string) => createHmac("sha256", secret).update(message).digest("hex");

export function signatureOk(message: string | Buffer, signature: string | null, secret: string) {
  const expected = Buffer.from(hmac(message, secret));
  const received = Buffer.from(signature ?? "");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

/** Valeur de cookie que le visiteur ne peut pas modifier. */
export function seal(value: unknown, secret: string) {
  const data = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${data}.${hmac(data, `cookie:${secret}`)}`;
}
export function unseal<T>(cookie: string | undefined, secret: string): T | null {
  const [data, signature] = cookie?.split(".") ?? [];
  if (!data || !signatureOk(data, signature ?? null, `cookie:${secret}`)) return null;
  return JSON.parse(Buffer.from(data, "base64url").toString()) as T;
}
