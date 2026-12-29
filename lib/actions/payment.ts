"use server";

import { getCourse } from "@/lib/courses";
import { isLang } from "@/lib/langs";
import { getProfile, getReceipts, type Receipt } from "@/lib/learning";
import { readOrder, saveOrder } from "@/lib/orders";
import { settlePayment } from "@/lib/settle";
import { getAdmin } from "@/lib/supabase/admin";
import { getSession } from "@/lib/supabase/server";
import { createPayment, methods, readPayment } from "@/lib/tranzak";

const REUSE = 14 * 60_000; // Tranzak ferme un paiement inachevé après 15 minutes.

export type StartResult = { url: string } | { paid: true } | { login: true } | { error: true };

/** Crée la commande dans la base, puis le paiement chez Tranzak. Le prix vient toujours de la base. */
export async function startPayment(slug: string, lang: string, chosen: string): Promise<StartResult> {
  const course = getCourse(String(slug));
  const method = methods.find((m) => m === chosen);
  if (!course || course.price <= 0 || !method || !isLang(lang)) return { error: true };

  const session = await getSession();
  if (!session) return { login: true };
  // Sans la clé du serveur, un paiement reçu ne pourrait pas être enregistré.
  if (!getAdmin()) {
    console.error("SUPABASE_SECRET_KEY manque : paiement refusé");
    return { error: true };
  }

  const { data: row } = await session.supabase.from("courses").select("id").eq("slug", course.slug).maybeSingle();
  const { data: order, error } = await session.supabase.rpc("create_order", { p_course: row?.id });
  if (error?.message === "ALREADY_OWNED") return { paid: true };
  const { data: saved } = await session.supabase.from("orders").select("amount_htg").eq("id", order).maybeSingle();
  if (error || saved?.amount_htg !== course.price) {
    console.error("Commande refusée", course.slug, error?.message ?? "prix du site différent de la base");
    return { error: true };
  }

  const previous = await readOrder();
  if (previous && previous.order === order && Date.now() - previous.created < REUSE) {
    const payment = await readPayment(previous.transaction);
    if (payment?.status === "completed") return { paid: true };
    if (payment && payment.status !== "failed" && previous.method === method) return { url: previous.url };
  }

  const profile = await getProfile();
  const payment = await createPayment({
    amount: course.price,
    payment_method: method,
    customer_name: `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() || session.email,
    customer_email: session.email || undefined,
    customer_phone: profile?.phone || undefined,
    reference: order,
    description: course.title,
    metadata: { slug: course.slug, lang },
  });
  if (!payment?.payment_url?.startsWith("https://") || payment.currency !== "HTG" || Number(payment.amount) !== course.price) return { error: true };

  // En mode test, MonCash est simulé et sa page n'existe pas : on passe directement à la vérification.
  const url = payment.simulated ? `/${lang}/formations/${course.slug}/achat?paiement=retour` : payment.payment_url;
  await saveOrder({ order, transaction: payment.transaction_id, slug: course.slug, lang, method, url, created: Date.now() });
  return { url };
}

export type CheckResult = { status: "paid"; receipt: Receipt; name: string } | { status: "pending" | "failed" };

/** Le webhook a peut-être déjà ouvert la formation. Sinon, le paiement est contrôlé maintenant. */
export async function checkPayment(slug: string): Promise<CheckResult> {
  const paid = async (): Promise<CheckResult | null> => {
    const receipt = (await getReceipts(String(slug))).get(slug);
    return receipt ? { status: "paid", receipt, name: (await getProfile())?.first_name ?? "" } : null;
  };
  const known = await paid();
  if (known) return known;

  const order = await readOrder();
  if (order?.slug !== slug) return { status: "failed" };
  const status = await settlePayment(order.transaction);
  return status === "paid" ? ((await paid()) ?? { status: "pending" }) : { status };
}
