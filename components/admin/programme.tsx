"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import Link from "next/link";
import type { FormEvent } from "react";
import { useAdmin } from "@/hooks/use-admin";
import { addItem, deleteItem, moveItem, renameModule } from "@/lib/actions/admin";
import type { Module } from "@/lib/types";
import { useConfirm } from "./confirm";
import { Notice } from "./parts";

type Kind = "module" | "lesson";

/** Modules et leçons d'une formation : ajouter, renommer, déplacer, supprimer. */
export function Programme({ course, modules, base }: { course: string; modules: Module[]; base: string }) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  const add = (kind: Kind, parent: string) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if ((await run(() => addItem(kind, parent, String(new FormData(form).get("title"))), "Ajouté.")).ok) form.reset();
  };
  const tools = (kind: Kind, id: string, title: string, first: boolean, last: boolean) => {
    const button = "grid size-11 shrink-0 cursor-pointer place-items-center transition-colors hover:text-brand disabled:cursor-default disabled:opacity-25";
    return (
      <span className="flex shrink-0">
        <button type="button" disabled={busy || first} aria-label={`Monter ${title}`} onClick={() => run(() => moveItem(kind, id, -1), "Déplacé.")} className={button}><ArrowUp aria-hidden className="size-5" /></button>
        <button type="button" disabled={busy || last} aria-label={`Descendre ${title}`} onClick={() => run(() => moveItem(kind, id, 1), "Déplacé.")} className={button}><ArrowDown aria-hidden className="size-5" /></button>
        <button type="button" disabled={busy} aria-label={`Supprimer ${title}`} className={button}
          onClick={async () => {
            const text = <p>{kind === "module" ? "Le module et toutes ses leçons seront effacés" : "La leçon, sa vidéo, son PDF et son exercice seront effacés"} pour toujours, aussi chez les étudiants déjà inscrits.</p>;
            if (await confirm({ title: `Supprimer « ${title} » ?`, text, action: "Supprimer" })) run(() => deleteItem(kind, id), "Supprimé.");
          }}><Trash2 aria-hidden className="size-5" /></button>
      </span>
    );
  };
  const adder = (kind: Kind, parent: string, label: string) => (
    <form onSubmit={add(kind, parent)} className="flex gap-2">
      <input name="title" required maxLength={140} aria-label={label} placeholder={label} className="field min-w-0 flex-1" />
      <button disabled={busy} className="btn-line shrink-0 px-5">Ajouter</button>
    </form>
  );
  return (
    <div className="flex flex-col gap-10">
      <Notice message={message} />
      {dialog}
      {modules.map((mod, i) => (
        <section key={mod.id} aria-label={mod.title}>
          <div className="mb-3 flex items-center gap-2">
            <input key={mod.title} defaultValue={mod.title} aria-label="Nom du module" maxLength={140} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
              onBlur={(e) => { const title = e.target.value.trim(); if (title && title !== mod.title) run(() => renameModule(mod.id, title), "Renommé."); }}
              className="min-w-0 flex-1 bg-transparent py-1 text-2xl font-bold tracking-[-0.03em]" />
            {tools("module", mod.id, mod.title, i === 0, i === modules.length - 1)}
          </div>
          <ol className="mb-2 flex flex-col gap-2">
            {mod.lessons.map((lesson, k) => (
              <li key={lesson.id} className="flex items-center gap-2 bg-soft pl-5">
                <Link href={`${base}/lecons/${lesson.id}`} className="flex min-h-14 min-w-0 flex-1 flex-col justify-center py-2 font-medium transition-colors hover:text-brand">
                  {lesson.title}{!lesson.ready && <span className="text-sm text-brand">À écrire</span>}
                </Link>
                {tools("lesson", lesson.id, lesson.title, k === 0, k === mod.lessons.length - 1)}
              </li>
            ))}
          </ol>
          {adder("lesson", mod.id, "Nom de la nouvelle leçon")}
        </section>
      ))}
      <div className="bg-soft p-5 sm:p-8"><p className="mb-3 font-medium">Nouveau module</p>{adder("module", course, "Nom du nouveau module")}</div>
    </div>
  );
}
