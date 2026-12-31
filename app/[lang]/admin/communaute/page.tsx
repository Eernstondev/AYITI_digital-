import Link from "next/link";
import { NewEvent } from "@/components/admin/new-event";
import { Heading } from "@/components/admin/parts";
import { requireStaff } from "@/lib/admin";
import { eventDay, eventTime } from "@/lib/events";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { getStats } from "@/lib/tickets";

export default async function AdminCommunity({ params }: PageProps<"/[lang]/admin/communaute">) {
  const base = `/${await getLang(params)}/admin/communaute`;
  const db = await requireStaff();
  const [{ data, error }, stats] = await Promise.all([
    db.from("events").select("id, title, starts_at, ends_at, place, is_published, sales_open, cancelled_at").order("starts_at", { ascending: false }).limit(200),
    getStats(db),
  ]);
  if (error) throw new Error(error.message);
  const now = new Date().toISOString();
  const coming = data.filter((e) => (e.ends_at ?? e.starts_at) >= now).reverse();
  const past = data.filter((e) => (e.ends_at ?? e.starts_at) < now);
  return (
    <div className="space">
      <Heading action={<NewEvent base={base} />}>Communauté</Heading>
      {data.length === 0 && <p className="letter">Ajoutez votre première rencontre. Elle paraîtra sur la page AD Community quand vous la publierez.</p>}
      {[["À venir", coming] as const, ["Passées", past] as const].map(([title, list]) => list.length > 0 && (
        <section key={title} className="mb-14">
          <h2 className="mb-5 text-3xl">{title}</h2>
          <ul className="flex flex-col gap-2">
            {list.map((e) => {
              const s = stats.get(e.id);
              const state = e.cancelled_at ? "Annulé" : !e.is_published ? "Brouillon" : e.sales_open ? "En vente" : "Vente fermée";
              return (
                <li key={e.id}>
                  <Link href={`${base}/${e.id}`} className="group flex flex-wrap items-end justify-between gap-4 bg-soft px-5 py-5 transition-colors hover:bg-ink hover:text-white">
                    <span className="min-w-0"><strong className="block text-2xl leading-tight tracking-[-0.03em] [overflow-wrap:anywhere]">{e.title}</strong><span className="block first-letter:uppercase">{eventDay(e.starts_at)}, {eventTime(e.starts_at)}</span><span className="font-semibold text-brand group-hover:text-white">{state}</span></span>
                    {s && <span className="shrink-0"><strong className="block text-2xl tracking-[-0.03em]">{s.sold} / {s.places}</strong>{formatPrice(s.revenue)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
