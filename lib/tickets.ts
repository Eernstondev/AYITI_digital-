import type { Client } from "./admin";
import type { Row } from "./ticket-methods";

export type Stats = { event_id: string; places: number; sold: number; entered: number; revenue: number; test_tickets: number; to_refund: number };

export async function getStats(db: Client) {
  const { data, error } = await db.rpc("event_stats");
  if (error) throw new Error(error.message);
  return new Map((data as Stats[]).map((s) => [s.event_id, s]));
}

/** Tickets payés ou annulés, du plus récent au plus ancien. Un paiement abandonné n'est pas un ticket. */
export async function getTickets(db: Client, event: string) {
  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("tickets").select("id, code, people, first_name, last_name, email, phone, amount_htg, status, method, transaction, extra_transaction, is_test, entered, sent_at, created_at, type:ticket_types(name)")
      .eq("event_id", event).neq("status", "pending").order("created_at", { ascending: false }).order("id").range(from, from + 999).overrideTypes<Row[], { merge: false }>();
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}
export { ticketMethods } from "./ticket-methods";
