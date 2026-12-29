import { Search } from "lucide-react";
import Link from "next/link";
import { Heading } from "@/components/admin/parts";
import { formatDate, requireStaff } from "@/lib/admin";
import { getLang } from "@/lib/i18n";

const LIMIT = 100;

export default async function AdminStudents({ params, searchParams }: PageProps<"/[lang]/admin/etudiants">) {
  const base = `/${await getLang(params)}/admin/etudiants`;
  // Lettres, chiffres, espaces, tirets et apostrophes : le reste a un sens spécial dans une recherche.
  const q = String([(await searchParams).q ?? ""].flat()[0]).replace(/[^\p{L}\p{N} '-]/gu, "").trim().slice(0, 60);
  const db = await requireStaff();
  let query = db.from("profiles").select("id, first_name, last_name, phone, created_at", { count: "exact" });
  for (const word of q.split(/\s+/).filter(Boolean)) query = query.or(`first_name.ilike."%${word}%",last_name.ilike."%${word}%",phone.ilike."%${word}%"`);
  const { data, error, count } = await query.order("created_at", { ascending: false }).limit(LIMIT);
  if (error) throw new Error(error.message);
  const { data: enrolled } = await db.from("enrollments").select("user_id").in("user_id", data.map((p) => p.id));
  const courses = Map.groupBy(enrolled ?? [], (e) => e.user_id);
  return (
    <div className="space">
      <Heading>Étudiants</Heading>
      <form className="mb-8 flex bg-soft has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-brand">
        <input type="search" name="q" defaultValue={q} aria-label="Chercher un étudiant" placeholder="Nom ou téléphone" className="h-16 min-w-0 flex-1 bg-transparent px-5 text-2xl font-bold tracking-[-0.03em] outline-none placeholder:text-body/70" />
        <button aria-label="Chercher" className="grid w-16 cursor-pointer place-items-center bg-ink text-white transition-colors hover:bg-brand"><Search aria-hidden className="size-6" /></button>
      </form>
      {data.length === 0 && <p className="letter">{q ? "Personne ne correspond à cette recherche." : "Aucun compte pour le moment."}</p>}
      <ul className="flex flex-col gap-2">
        {data.map((p) => {
          const total = courses.get(p.id)?.length ?? 0;
          return (
            <li key={p.id}>
              <Link href={`${base}/${p.id}`} className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-soft px-5 py-4 transition-colors hover:bg-ink hover:text-white">
                <strong className="text-xl tracking-[-0.02em]">{`${p.first_name} ${p.last_name}`.trim() || "Sans nom"}</strong>
                <span className="flex flex-wrap gap-x-5 text-body group-hover:text-white"><span>{p.phone}</span><span>{total} formation{total > 1 && "s"}</span><span>{formatDate(p.created_at)}</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
      {(count ?? 0) > LIMIT && <p className="mt-6 text-body">Les {LIMIT} plus récents, sur {count}. Cherchez un nom pour trouver les autres.</p>}
    </div>
  );
}
