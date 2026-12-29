import { formatPrice } from "@/lib/format";

type Day = { day: string; amount: number };
const name = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

/** Ventes des 30 derniers jours, une barre par jour. */
export function SalesBars({ days }: { days: Day[] }) {
  const top = Math.max(...days.map((d) => d.amount));
  if (top === 0) return null;
  return (
    <figure className="mt-9">
      <div role="img" aria-label={`Ventes des 30 derniers jours. Meilleur jour : ${formatPrice(top)}.`} className="flex h-28 items-end gap-[2px] sm:h-36 sm:gap-1">
        {days.map(({ day, amount }) => (
          <span key={day} title={`${name(day)} : ${formatPrice(amount)}`} className="group flex h-full flex-1 items-end">
            <span className={`block w-full origin-bottom animate-[grow-up_0.7s_cubic-bezier(0.2,0.8,0.2,1)] ${amount ? "bg-white" : "bg-white/30"}`} style={{ height: amount ? `${Math.max(6, (amount / top) * 100)}%` : "2px" }} />
          </span>
        ))}
      </div>
      <figcaption className="mt-3 flex justify-between text-sm"><span>{name(days[0].day)}</span><span>Aujourd&apos;hui</span></figcaption>
    </figure>
  );
}
