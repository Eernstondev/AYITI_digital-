"use client";

import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/use-admin";
import { archiveCourse, deleteCourse, publishCourse } from "@/lib/actions/admin";
import { useConfirm } from "./confirm";

type Props = { id: string; slug: string; title: string; state: "online" | "draft" | "archived"; ready: boolean; students: number; list: string; site: string };

/** Titre d'une formation : rouge quand elle est en ligne, noir quand personne ne peut l'acheter. */
export function CourseHead({ id, slug, title, state, ready, students, list, site }: Props) {
  const router = useRouter();
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  const people = students > 1 ? `Les ${students} étudiants déjà inscrits` : "L'étudiant déjà inscrit";
  const keep = students > 1 ? "gardent leur accès et toutes leurs leçons" : "garde son accès et toutes ses leçons";
  const lines = {
    online: ready ? "En ligne : les étudiants peuvent la suivre." : "En ligne avec « Bientôt » : aucune leçon n'est prête, elle ne peut pas être achetée.",
    draft: "Brouillon : elle n'est pas sur le site.",
    archived: "Archivée : elle n'est plus sur le site.",
  };
  const archive = () => run(() => archiveCourse(id, true), "Vous la retrouverez dans l'onglet Archivées.");

  async function remove() {
    const answer = await confirm({
      title: `Supprimer « ${title} » ?`,
      text: students
        ? <><p>{people} {keep}. Personne d&apos;autre ne pourra y entrer.</p><p>Vous ne pourrez plus la modifier ni la remettre en vente. Pour garder ce choix, archivez-la.</p></>
        : <p>Personne ne la suit : la formation et ses leçons seront effacées pour toujours.</p>,
      action: "Supprimer", other: state === "archived" ? undefined : "Archiver plutôt",
    });
    if (answer === "other") return archive();
    if (answer && (await run(() => deleteCourse(id), "Supprimée.")).ok) router.push(list);
  }
  const plain = "inline-flex min-h-12 cursor-pointer items-center px-3 font-medium underline underline-offset-4 hover:no-underline disabled:opacity-50";
  return (
    <header className={`px-5 pt-4 pb-9 text-white transition-colors sm:pt-8 sm:pb-12 lg:px-10 [&_:focus-visible]:outline-white ${state === "online" ? "bg-brand" : "bg-neutral-800"}`}>
      <Link href={list} className="inline-flex min-h-11 items-center gap-2 hover:underline"><ArrowLeft aria-hidden className="size-5" />Formations</Link>
      <h1 className="mt-6 text-[11vw] leading-[0.98] tracking-[-0.05em] [overflow-wrap:anywhere] sm:mt-10 sm:text-7xl">{title}</h1>
      <p className="mt-5 max-w-2xl font-serif text-xl sm:text-2xl">{lines[state]} {state !== "online" && students > 0 && `${people} ${keep}.`}{state === "online" && students > 0 && `${students} étudiant${students > 1 ? "s" : ""}.`}</p>
      <div className="mt-7 -ml-px flex flex-wrap items-center gap-2">
        {state === "archived"
          ? <button type="button" disabled={busy} onClick={() => run(() => archiveCourse(id, false), "Reprise en brouillon. Publiez-la quand vous êtes prêt.")} className="btn-line border-white">Reprendre</button>
          : <button type="button" disabled={busy} onClick={() => run(() => publishCourse(id, state === "draft"), state === "draft" ? "La formation est en ligne." : "La formation n'est plus sur le site.")} className="btn-line border-white">{state === "draft" ? "Publier" : "Dépublier"}</button>}
        {state !== "archived" && <button type="button" disabled={busy} onClick={archive} className={plain}>Archiver</button>}
        <button type="button" disabled={busy} onClick={remove} className={plain}>Supprimer</button>
        {state === "online" && <Link href={`${site}/formations/${slug}`} className={`${plain} gap-1.5`}>Voir sur le site<ArrowUpRight aria-hidden className="size-4" /></Link>}
      </div>
      <p role="status" className="mt-4 min-h-6 font-medium">{message?.text}</p>
      {dialog}
    </header>
  );
}
