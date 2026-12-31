import Link from "next/link";
import { type Event, eventDay, eventTime } from "@/lib/events";
import { formatPrice } from "@/lib/format";
import type { Lang, Messages } from "@/lib/i18n";

/** Ce que l'événement coûte, ou pourquoi on ne peut plus acheter. */
export function priceLine(event: Event, t: Messages["events"]) {
  if (event.cancelled) return t.cancelled;
  if (!event.open || event.types.length === 0) return t.closed;
  if (event.types.every((type) => type.left === 0)) return t.soldOut;
  const prices = event.types.filter((type) => type.left > 0).map((type) => type.price);
  const low = Math.min(...prices);
  const price = low === 0 ? t.free : formatPrice(low);
  return prices.some((p) => p !== low) ? t.from.replace("{price}", price) : price;
}

export function EventList({ events, lang, m }: { events: Event[]; lang: Lang; m: Messages }) {
  const t = m.events;
  if (events.length === 0) return <p className="letter">{t.none}</p>;
  return (
    <ul className="flex flex-col gap-4">
      {events.map((event) => (
        <li key={event.slug}>
          <Link href={`/${lang}/evenements/${event.slug}`} className="group block bg-soft p-6 transition-colors hover:bg-ink hover:text-white sm:p-9">
            <span className="block font-medium text-brand first-letter:uppercase group-hover:text-white">{eventDay(event.starts_at, lang)}, {eventTime(event.starts_at, lang)}</span>
            <strong className="mt-3 block text-3xl leading-none tracking-[-0.04em] [overflow-wrap:anywhere] sm:text-5xl">{event.title}</strong>
            <span className="mt-4 block font-serif text-lg sm:text-xl">{t[event.kind]}{event.place && `, ${event.place}`}</span>
            <span className="mt-1 block text-lg font-semibold">{priceLine(event, t)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
