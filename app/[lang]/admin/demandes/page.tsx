import { MessageDone } from "@/components/admin/message-done";
import { Heading } from "@/components/admin/parts";
import { formatDate, requireStaff } from "@/lib/admin";
import { departments } from "@/lib/departments";
import { whatsapp } from "@/lib/events";

export default async function AdminRequests() {
  const db = await requireStaff();
  const { data, error } = await db.from("department_requests").select("id, department, first_name, last_name, email, phone, message, created_at, handled_at").order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error(error.message);
  const list = data.toSorted((a, b) => Number(a.handled_at !== null) - Number(b.handled_at !== null));
  return (
    <div className="space">
      <Heading>Demandes</Heading>
      {list.length === 0 && <p className="letter">Personne n&apos;a encore demandé à rejoindre un département.</p>}
      <ul className="flex flex-col gap-3">
        {list.map((r) => {
          const name = departments.find((d) => d.slug === r.department)?.name ?? r.department;
          return (
            <li key={r.id} className={`p-5 sm:p-8 ${r.handled_at ? "bg-soft" : "bg-ink text-white"}`}>
              <p className="flex flex-wrap justify-between gap-x-6"><strong className="text-2xl tracking-[-0.03em]">{r.first_name} {r.last_name}</strong><span>{formatDate(r.created_at)}</span></p>
              <p className="mt-1 text-lg">Veut rejoindre <strong>{name}</strong></p>
              {r.message && <p className="mt-4 max-w-3xl font-serif text-xl leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{r.message}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a href={whatsapp(r.phone, `Bonjour ${r.first_name}, ici Ayiti Digital. Vous avez demandé à rejoindre ${name}.`)} target="_blank" rel="noreferrer" className="btn">WhatsApp</a>
                <a href={`mailto:${r.email}?subject=${encodeURIComponent(name)}`} className="btn-line border-white [overflow-wrap:anywhere]">{r.email}</a>
                <MessageDone id={r.id} done={r.handled_at !== null} request />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
