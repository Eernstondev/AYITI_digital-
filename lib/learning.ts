import { getCourse } from "./courses";
import { getSession } from "./supabase/server";
import type { Course } from "./types";

export type Receipt = { transaction: string; amount: number; method: string; date: string };
export type Learning = { course: Course; receipt?: Receipt };

type OrderRow = { amount_htg: number; course: { slug: string } | null; payments: { provider: string; reference: string; status: string; reviewed_at: string }[] };

/** Reçus des commandes payées de l'étudiant connecté, par formation. */
export async function getReceipts(slug?: string): Promise<Map<string, Receipt>> {
  const receipts = new Map<string, Receipt>();
  const session = await getSession();
  if (!session) return receipts;
  let query = session.supabase
    .from("orders").select("amount_htg, course:courses!inner(slug), payments(provider, reference, status, reviewed_at)")
    .eq("user_id", session.id).eq("status", "paid");
  if (slug) query = query.eq("course.slug", slug);
  const { data, error } = await query.overrideTypes<OrderRow[], { merge: false }>();
  if (error) console.error("Reçus", error.message);
  for (const order of data ?? []) {
    const payment = order.payments.find((p) => p.status === "approved");
    if (order.course && payment) receipts.set(order.course.slug, { transaction: payment.reference, amount: order.amount_htg, method: payment.provider, date: payment.reviewed_at });
  }
  return receipts;
}

/** Formations ouvertes à l'étudiant connecté, la plus récente en premier. */
export async function getLearning(): Promise<Learning[]> {
  const session = await getSession();
  if (!session) return [];
  const [{ data, error }, receipts] = await Promise.all([
    session.supabase.from("enrollments").select("course:courses(slug)").eq("user_id", session.id).order("created_at", { ascending: false })
      .overrideTypes<{ course: { slug: string } | null }[], { merge: false }>(),
    getReceipts(),
  ]);
  if (error) console.error("Formations", error.message);
  return (data ?? []).flatMap(({ course: row }) => {
    const course = row && getCourse(row.slug);
    return course ? [{ course, receipt: receipts.get(course.slug) }] : [];
  });
}

export async function getProfile() {
  const session = await getSession();
  if (!session) return null;
  const { data } = await session.supabase.from("profiles").select("first_name, last_name, phone, country").eq("id", session.id).maybeSingle();
  return data && { ...data, email: session.email };
}
