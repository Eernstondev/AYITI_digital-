import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { encode } from "uqr";
import { PrintButton } from "@/components/events/print-button";
import { eventDay, eventTime, fill, getTicket, showCode, ticketUrl, whatsapp } from "@/lib/events";
import { formatPrice } from "@/lib/format";
import { getLang, getMessages } from "@/lib/i18n";

// Le ticket change à l'entrée : jamais de copie gardée.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ticket", robots: { index: false }, referrer: "no-referrer" };

export default async function TicketPage({ params }: PageProps<"/[lang]/ticket/[code]">) {
  const lang = await getLang(params);
  const t = getMessages(lang).events;
  const ticket = await getTicket((await params).code);
  if (!ticket) notFound();
  const url = ticketUrl(ticket.code);
  const qr = encode(url, { ecc: "M", border: 0 });
  const dots = qr.data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  const day = `${eventDay(ticket.starts_at, lang)}, ${eventTime(ticket.starts_at, lang)}`;
  const used = ticket.entered >= ticket.people;
  const state = ticket.cancelled ? t.dead : used ? t.used : ticket.entered > 0 ? fill(t.usedPart, { n: ticket.entered, total: ticket.people }) : "";

  return (
    <div className="px-5 pt-8 pb-20 sm:pt-16">
      <h1 className="mx-auto max-w-md text-4xl print:hidden">{t.ticket}</h1>
      <article data-certificate className="mx-auto mt-6 max-w-md">
        <div className="unfold bg-brand p-6 text-white [print-color-adjust:exact] sm:p-8">
          <p className="font-medium">{t[ticket.kind]}</p>
          <h2 className="mt-2 text-4xl leading-none tracking-[-0.04em] [overflow-wrap:anywhere]">{ticket.event}</h2>
          <p className="mt-5 text-lg first-letter:uppercase">{day}</p>
          {ticket.place && <p className="text-lg">{ticket.place}</p>}
        </div>
        <div className="border-2 border-t-0 border-dashed border-ink p-6 sm:p-8">
          {state && <p className="mb-5 bg-ink px-4 py-3 text-center font-semibold text-white">{state}</p>}
          <svg viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label="QR code" shapeRendering="crispEdges" className={`mx-auto w-full max-w-72 ${ticket.cancelled || used ? "opacity-15" : ""}`}><path d={dots} /></svg>
          <p className="mt-4 text-center font-medium tracking-[0.08em]">{showCode(ticket.code)}</p>
          <p className="mt-6 text-3xl leading-none font-bold tracking-[-0.04em] [overflow-wrap:anywhere]">{ticket.name}</p>
          <p className="mt-2 text-xl">{ticket.type}, <strong>{ticket.people > 1 ? fill(t.many, { n: ticket.people }) : t.one}</strong></p>
          <p className="mt-1 text-body">{ticket.is_test ? t.test : ticket.amount_htg === 0 ? t.free : `${t.paid} ${formatPrice(ticket.amount_htg)}`}</p>
        </div>
      </article>
      <div className="mx-auto mt-6 flex max-w-md flex-col gap-3 print:hidden">
        <p className="font-serif text-lg leading-relaxed">{t.ticketText}</p>
        <a href={whatsapp(ticket.phone, fill(t.message, { event: ticket.event, date: day, url }))} target="_blank" rel="noreferrer" className="btn min-h-14 text-lg">{t.whatsapp}</a>
        <PrintButton label={t.print} />
        <Link href={`/${lang}/evenements/${ticket.slug}`} className="link inline-flex min-h-11 items-center self-center">{t.see}</Link>
      </div>
    </div>
  );
}
