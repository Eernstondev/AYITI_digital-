import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { priceLine } from "@/components/events/event-list";
import { TicketForm } from "@/components/events/ticket-form";
import { PageIntro } from "@/components/layout/page-intro";
import { eventDay, eventTime, getEvent } from "@/lib/events";
import { getLang, getMessages } from "@/lib/i18n";

type Props = PageProps<"/[lang]/evenements/[slug]">;
const load = cache(async (slug: string) => (await getEvent(slug)) ?? notFound());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await load((await params).slug);
  return { title: event.title, description: event.description.slice(0, 160) || undefined };
}

export default async function EventPage({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  const t = m.events;
  const event = await load((await params).slug);
  const { paiement } = await searchParams;
  const facts = [
    [t.when, `${eventDay(event.starts_at, lang)}, ${eventTime(event.starts_at, lang)}${event.ends_at ? ` ${t.to} ${eventTime(event.ends_at, lang)}` : ""}`],
    [t.where, event.place],
  ].filter(([, value]) => value);
  const selling = event.open && event.types.some((type) => type.left > 0);

  return (
    <>
      <PageIntro title={event.title} />
      <div className="inset pt-8 pb-14 sm:pt-10 sm:pb-20">
        <p className="text-lg font-medium text-brand">{t[event.kind]}</p>
        <dl className="mt-4 flex max-w-[44rem] flex-col gap-3 text-xl sm:text-2xl">
          {facts.map(([label, value]) => <div key={label} className="flex gap-4"><dt className="w-20 shrink-0 text-body">{label}</dt><dd className="min-w-0 font-semibold [overflow-wrap:anywhere] first-letter:uppercase">{value}</dd></div>)}
        </dl>
        {event.description && <p className="letter mt-10 whitespace-pre-line [overflow-wrap:anywhere]">{event.description}</p>}
        {!selling && <p className="mt-10 max-w-[44rem] bg-ink px-6 py-5 text-xl font-semibold text-white">{priceLine(event, t)}</p>}
      </div>
      {(selling || paiement === "retour") && <TicketForm event={event} lang={lang} t={t} auth={m.auth} checkout={m.checkout} returning={paiement === "retour" || paiement === "annule" ? paiement : undefined} />}
    </>
  );
}
