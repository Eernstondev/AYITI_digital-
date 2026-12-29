import { MessageDone } from "@/components/admin/message-done";
import { Heading } from "@/components/admin/parts";
import { formatDate, requireStaff } from "@/lib/admin";

export default async function AdminMessages() {
  const db = await requireStaff();
  const { data, error } = await db.from("contact_messages").select("id, name, email, message, created_at, handled_at").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(error.message);
  const list = data.toSorted((a, b) => Number(a.handled_at !== null) - Number(b.handled_at !== null));
  return (
    <div className="space">
      <Heading>Messages</Heading>
      {list.length === 0 && <p className="letter">Aucun message pour le moment.</p>}
      <ul className="flex flex-col gap-3">
        {list.map((m) => (
          <li key={m.id} className={`p-5 sm:p-8 ${m.handled_at ? "bg-soft" : "bg-ink text-white"}`}>
            <p className="flex flex-wrap justify-between gap-x-6"><strong className="text-2xl tracking-[-0.03em]">{m.name}</strong><span>{formatDate(m.created_at)}</span></p>
            <p className="mt-4 max-w-3xl font-serif text-xl leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{m.message}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent("Ayiti Digital")}`} className="btn-line border-white">Répondre à {m.email}</a>
              <MessageDone id={m.id} done={m.handled_at !== null} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
