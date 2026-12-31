import Link from "next/link";
import { notFound } from "next/navigation";
import { DoorLink } from "@/components/admin/door-link";
import { EventForm, EventState } from "@/components/admin/event-form";
import { Heading } from "@/components/admin/parts";
import { SellTicket } from "@/components/admin/sell-ticket";
import { TicketRows } from "@/components/admin/ticket-rows";
import { TicketTypes } from "@/components/admin/ticket-types";
import { requireStaff } from "@/lib/admin";
import { eventDay, eventTime, toLocal } from "@/lib/events";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { getStats, getTickets } from "@/lib/tickets";

export default async function AdminEvent({ params }: PageProps<"/[lang]/admin/communaute/[id]">) {
  const lang = await getLang(params);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await requireStaff();
  const { data: event } = await db.from("events").select("*").eq("id", id).maybeSingle();
  if (!event) notFound();
  const [{ data: types }, tickets, stats] = await Promise.all([
    db.from("ticket_types").select("id, name, price_htg, places").eq("event_id", id).order("position").order("price_htg"),
    getTickets(db, id),
    getStats(db),
  ]);
  const s = stats.get(id);
  const base = `/${lang}/admin/communaute`;
  const numbers = s && [[`${s.sold} / ${s.places}`, "places vendues"], [formatPrice(s.revenue), "reçus"], [String(s.entered), "entrés"]];

  return (
    <div className="space">
      <Link href={base} className="link inline-flex min-h-11 items-center">Communauté</Link>
      <Heading>{event.title}</Heading>
      <EventState id={id} published={event.is_published} open={event.sales_open} cancelled={event.cancelled_at !== null} address={`/${lang}/evenements/${event.slug}`} share={`${siteUrl}/evenements/${event.slug}`} title={event.title} />

      {numbers && <dl className="mt-10 grid gap-2 sm:grid-cols-3">{numbers.map(([value, label]) => <div key={label} className="flex flex-col-reverse bg-ink px-5 py-5 text-white"><dt>{label}</dt><dd className="text-3xl font-bold tracking-[-0.04em]">{value}</dd></div>)}</dl>}
      {s && s.test_tickets > 0 && <p className="mt-4 border-l-4 border-brand pl-4 text-lg">{s.test_tickets} {s.test_tickets > 1 ? "tickets payés" : "ticket payé"} en mode test : aucun argent n&apos;a été reçu. Le scanner le signale à l&apos;entrée.</p>}
      {s && s.to_refund > 0 && <p className="mt-4 bg-brand px-5 py-4 text-lg text-white">{s.to_refund} {s.to_refund > 1 ? "tickets ont été payés" : "ticket a été payé"} deux fois. Remboursez le second paiement depuis Tranzak : son numéro est dans la liste.</p>}

      <section className="mt-14">
        <h2 className="mb-2 text-3xl">Tarifs</h2>
        <p className="mb-5 text-body">Le prix est pour une personne. Un ticket peut être acheté pour 1 à 5 personnes.</p>
        <TicketTypes event={id} types={types ?? []} />
      </section>
      <section className="mt-14">
        <h2 className="mb-5 text-3xl">Le jour de l&apos;événement</h2>
        <DoorLink id={id} url={`${siteUrl}/entree/${event.door_key}`} title={event.title} />
      </section>
      <section className="mt-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><h2 className="text-3xl">Tickets</h2>{tickets.length > 0 && <a href={`${base}/${id}/export`} download className="btn-line">Télécharger pour Excel</a>}</div>
        {types && types.length > 0 && <SellTicket types={types} />}
        <TicketRows tickets={tickets} title={event.title} when={`${eventDay(event.starts_at)}, ${eventTime(event.starts_at)}`} site={siteUrl} lang={lang} />
      </section>
      <section className="mt-14">
        <h2 className="mb-5 text-3xl">Informations</h2>
        <EventForm id={id} event={{ title: event.title, kind: event.kind, place: event.place, description: event.description, starts_at: toLocal(new Date(event.starts_at)), ends_at: event.ends_at ? toLocal(new Date(event.ends_at)) : "" }} />
      </section>
    </div>
  );
}
