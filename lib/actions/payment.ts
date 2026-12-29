"use server";

import { randomUUID } from "node:crypto";
import { getCourse } from "@/lib/courses";
import { isLang } from "@/lib/langs";
import { addPurchase, type Purchase, readOrder, saveOrder } from "@/lib/orders";
import { createPayment, type Method, methods, readPayment, verifyPayment } from "@/lib/tranzak";

const REUSE = 14 * 60_000; // Tranzak ferme un paiement inachevé après 15 minutes.
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

type Input = { slug: string; lang: string; method: string; name: string; email: string; phone: string };
export type StartResult = { url: string } | { paid: true } | { error: true };

/** Crée le paiement chez Tranzak. Le prix vient toujours du serveur. */
export async function startPayment(input: Input): Promise<StartResult> {
  const course = getCourse(text(input?.slug, 120));
  const method = methods.find((m) => m === input?.method) as Method | undefined;
  if (!course || course.price <= 0 || !method || !isLang(input.lang)) return { error: true };

  const previous = await readOrder();
  if (previous?.slug === course.slug && Date.now() - previous.created < REUSE) {
    const payment = await readPayment(previous.transaction);
    if (payment?.status === "completed") return { paid: true };
    if (payment && payment.status !== "failed" && previous.method === method) return { url: previous.url };
  }

  const email = text(input.email, 255);
  const name = text(input.name, 255) || previous?.name || "";
  const reference = `AYD-${randomUUID()}`;
  const payment = await createPayment({
    amount: course.price,
    payment_method: method,
    customer_name: name || email || "Client Ayiti Digital",
    customer_email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined,
    customer_phone: text(input.phone, 20) || undefined,
    reference,
    description: course.title,
    metadata: { slug: course.slug, lang: input.lang },
  });
  if (!payment?.payment_url?.startsWith("https://") || payment.currency !== "HTG" || Number(payment.amount) !== course.price) return { error: true };

  // En mode test, MonCash est simulé et sa page n'existe pas : on passe directement à la vérification.
  const url = payment.simulated ? `/${input.lang}/formations/${course.slug}/achat?paiement=retour` : payment.payment_url;
  await saveOrder({
    reference, transaction: payment.transaction_id, slug: course.slug, lang: input.lang, price: course.price,
    method, name, url, created: Date.now(),
  });
  return { url };
}

export type CheckResult = { status: "paid"; receipt: Purchase } | { status: "pending" | "failed" };

/** Seule cette vérification auprès de Tranzak ouvre une formation. */
export async function checkPayment(slug: string): Promise<CheckResult> {
  const order = await readOrder();
  if (!order || order.slug !== slug) return { status: "failed" };

  const payment = await verifyPayment(order.transaction);
  if (payment?.status === "failed") return { status: "failed" };
  if (payment?.status !== "completed") return { status: "pending" };
  if (payment.reference !== order.reference || payment.currency !== "HTG" || Number(payment.amount) !== order.price) {
    console.error("Paiement différent de la commande", order.reference);
    return { status: "failed" };
  }
  const receipt: Purchase = {
    slug, transaction: payment.transaction_id, amount: order.price, method: payment.payment_method,
    name: order.name, date: payment.completed_at ?? new Date().toISOString(),
  };
  await addPurchase(receipt);
  return { status: "paid", receipt };
}
