"use server";

import { departments } from "@/lib/departments";
import { isLang, type Lang } from "@/lib/langs";
import { settlePayment } from "@/lib/settle";
import { getAdmin } from "@/lib/supabase/admin";
import { getVisitor } from "@/lib/supabase/visitor";
import { clearTicketOrder, readTicketOrder, saveTicketOrder } from "@/lib/ticket-order";
import { createPayment, methods } from "@/lib/tranzak";

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const phoneOk = (phone: string) => /^\+?\d{8,15}$/.test(phone.replace(/[^\d+]/g, ""));
const emailOk = (email: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

export async function joinDepartment(department: string, form: Record<string, string>): Promise<"sent" | "limit" | "error"> {
  // Case cachée : une personne ne la voit pas, un robot la remplit.
  if (text(form?.website, 10)) return "sent";
  const slug = departments.find((d) => d.slug === department)?.slug;
  const supabase = getVisitor();
  if (!slug || !supabase) return "error";
  const { error } = await supabase.rpc("join_department", {
    p_department: slug, p_first: text(form.first_name, 60), p_last: text(form.last_name, 60), p_email: text(form.email, 254), p_phone: text(form.phone, 30), p_message: text(form.message, 2000),
  });
  if (!error) return "sent";
  if (error.message === "TOO_MANY") return "limit";
  if (error.code !== "23514") console.error("Demande", error.message);
  return "error";
}

export type TicketProblem = "soldOut" | "closed" | "many" | "form" | "error";
export type TicketStart = { url: string } | { code: string } | { problem: TicketProblem };
const problems: Record<string, TicketProblem> = { SOLD_OUT: "soldOut", CLOSED: "closed", TOO_MANY: "many", BAD_GROUP: "form", BAD_METHOD: "form" };
type Booked = { id: string; code: string; amount: number; paid: boolean; title: string };

/** Garde les places, puis ouvre le paiement. Le prix vient toujours de la base. */
export async function startTicket(slug: string, lang: Lang, form: Record<string, string>): Promise<TicketStart> {
  const first = text(form?.first_name, 60);
  const last = text(form?.last_name, 60);
  const email = text(form?.email, 254);
  const phone = text(form?.phone, 30);
  const method = methods.find((m) => m === form?.method) ?? methods[0];
  if (!isLang(lang) || !/^[a-z0-9-]+$/.test(String(slug)) || !first || !last || !emailOk(email) || !phoneOk(phone) || !/^[0-9a-f-]{36}$/.test(form?.type)) return { problem: "form" };
  const admin = getAdmin();
  if (!admin) {
    console.error("SUPABASE_SECRET_KEY manque : vente de tickets refusée");
    return { problem: "error" };
  }

  // Un paiement commencé juste avant a peut-être abouti : on ne fait pas payer deux fois.
  const previous = await readTicketOrder();
  if (previous?.slug === slug && (await settlePayment(previous.transaction)) === "paid") {
    await clearTicketOrder();
    return { code: previous.code };
  }

  const { data, error } = await admin.rpc("book_ticket", { p_type: form.type, p_people: Number(form.people), p_first: first, p_last: last, p_email: email, p_phone: phone, p_method: method });
  if (error) {
    const problem = problems[error.message] ?? (error.code === "23514" ? "form" : "error");
    if (problem === "error") console.error("Ticket", error.message);
    return { problem };
  }
  const ticket = data as Booked;
  if (ticket.paid) return { code: ticket.code };

  const payment = await createPayment({
    amount: ticket.amount, payment_method: method, customer_name: `${first} ${last}`, customer_email: email, customer_phone: phone,
    reference: ticket.id, description: ticket.title, metadata: { ticket: ticket.code, lang },
  });
  if (!payment?.payment_url?.startsWith("https://") || payment.currency !== "HTG" || Number(payment.amount) !== ticket.amount) return { problem: "error" };
  await saveTicketOrder({ code: ticket.code, transaction: payment.transaction_id, slug, lang, created: Date.now() });
  // En mode test, MonCash est simulé et sa page n'existe pas : on passe directement à la vérification.
  return { url: payment.simulated ? `/${lang}/evenements/${slug}?paiement=retour` : payment.payment_url };
}

export type TicketCheck = { status: "paid"; code: string } | { status: "pending" | "failed" };
export async function checkTicket(slug: string): Promise<TicketCheck> {
  const order = await readTicketOrder();
  if (order?.slug !== slug) return { status: "failed" };
  const status = await settlePayment(order.transaction);
  if (status !== "paid") return { status };
  await clearTicketOrder();
  return { status, code: order.code };
}

export type Scan = {
  result: "ok" | "used" | "choose" | "unpaid" | "cancelled" | "unknown" | "other_event" | "closed" | "offline";
  code?: string; name?: string; type?: string; people?: number; entered?: number; at?: string | null; now?: number | null; test?: boolean;
};
export type Door = { title: string; starts_at: string; expected: number; entered: number };
export type Found = { code: string; name: string; phone: string; people: number; entered: number };
const isKey = (key: unknown): key is string => typeof key === "string" && /^[0-9a-f-]{36}$/.test(key);

/** Contrôle un ticket à l'entrée. L'adresse secrète de l'événement remplace le compte. */
export async function scanTicket(door: string, code: string, people?: number): Promise<{ scan: Scan; door: Door | null }> {
  const supabase = getVisitor();
  if (!isKey(door) || !supabase) return { scan: { result: "closed" }, door: null };
  const { data, error } = await supabase.rpc("door_scan", { p_door: door, p_code: text(code, 12), p_people: people ?? null });
  if (error) {
    console.error("Entrée", error.message);
    return { scan: { result: "offline" }, door: null };
  }
  const { data: counts } = await supabase.rpc("door_event", { p_door: door });
  return { scan: data as Scan, door: counts as Door | null };
}

export async function findTicket(door: string, query: string): Promise<Found[]> {
  const { data } = (isKey(door) && (await getVisitor()?.rpc("door_find", { p_door: door, p_query: text(query, 60) }))) || { data: [] };
  return (data as Found[]) ?? [];
}
