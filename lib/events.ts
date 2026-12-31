import { unstable_cache } from "next/cache";
import { CATALOG } from "./courses";
import type { Lang } from "./langs";
import { siteUrl } from "./site";
import { getVisitor } from "./supabase/visitor";

export type TicketType = { id: string; name: string; price: number; left: number };
export type Event = { slug: string; title: string; kind: "meeting" | "training"; description: string; place: string; starts_at: string; ends_at: string | null; cancelled: boolean; open: boolean; types: TicketType[] };
export type Ticket = { code: string; event: string; slug: string; kind: Event["kind"]; place: string; starts_at: string; ends_at: string | null; type: string; people: number; name: string; phone: string; amount_htg: number; entered: number; is_test: boolean; cancelled: boolean };

const ZONE = "America/Port-au-Prince";
const locale = (lang: Lang) => (lang === "en" ? "en-GB" : "fr-FR");

export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
export const eventDay = (date: string, lang: Lang = "fr") => new Date(date).toLocaleDateString(locale(lang), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: ZONE });
export const eventTime = (date: string, lang: Lang = "fr") => new Date(date).toLocaleTimeString(locale(lang), { hour: "2-digit", minute: "2-digit", timeZone: ZONE });
/** « 2027-02-14T15:00 » à l'heure d'Haïti, pour les cases de date. */
export const toLocal = (date: Date) => date.toLocaleString("sv-SE", { timeZone: ZONE }).replace(" ", "T").slice(0, 16);
export function fromLocal(value: string) {
  const guess = new Date(`${value}Z`);
  return Number.isNaN(guess.getTime()) ? null : new Date(guess.getTime() * 2 - new Date(`${toLocal(guess)}Z`).getTime());
}

async function board(slug?: string): Promise<Event[]> {
  const { data, error } = (await getVisitor()?.rpc("event_board", slug ? { p_slug: slug } : {})) ?? { data: [], error: null };
  if (error) throw new Error(error.message);
  return data as Event[];
}
/** Événements à venir. Une minute de cache : les places restantes sont relues à l'achat. */
export const getEvents = unstable_cache(() => board(), ["events"], { tags: [CATALOG], revalidate: 60 });
export const getEvent = async (slug: string) => (await board(slug))[0];

export async function getTicket(code: string): Promise<Ticket | undefined> {
  if (!/^[0-9a-f]{12}$/i.test(code)) return;
  const { data, error } = (await getVisitor()?.rpc("ticket_card", { p_code: code })) ?? { data: [], error: null };
  if (error) throw new Error(error.message);
  return (data as Ticket[])[0];
}

export const ticketUrl = (code: string) => `${siteUrl}/ticket/${code}`;
export const showCode = (code: string) => code.replace(/(.{4})(?=.)/g, "$1-");
export { whatsapp } from "./whatsapp";
