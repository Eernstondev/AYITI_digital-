"use client";

import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/use-admin";
import { deleteCourse, publishCourse } from "@/lib/actions/admin";
import { Notice } from "./parts";

export function CourseState({ id, title, published, ready, list }: { id: string; title: string; published: boolean; ready: boolean; list: string }) {
  const router = useRouter();
  const { busy, message, run } = useAdmin();
  return (
    <section className={`p-5 sm:p-8 ${published ? "bg-soft" : "bg-brand text-white"}`}>
      <p className="font-serif text-xl">{!published ? "Brouillon : personne ne voit cette formation." : ready ? "Publiée : les étudiants peuvent la suivre." : "Publiée avec « Bientôt » : aucune leçon n'est prête, elle ne peut pas être achetée."}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => run(() => publishCourse(id, !published), published ? "La formation n'est plus visible." : "La formation est en ligne.")} className="btn-line">{published ? "Dépublier" : "Publier"}</button>
        <button type="button" disabled={busy} className="min-h-12 cursor-pointer px-3 font-medium underline" onClick={async () => {
          if (!window.confirm(`Supprimer « ${title} » et toutes ses leçons ? C'est définitif.`)) return;
          if ((await run(() => deleteCourse(id), "")).ok) router.push(list);
        }}>Supprimer</button>
      </div>
      <div className="mt-4"><Notice message={message} /></div>
    </section>
  );
}
