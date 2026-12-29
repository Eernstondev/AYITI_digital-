"use client";

import type { FormEvent } from "react";
import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { addMember, removeMember } from "@/lib/actions/admin";
import type { Role } from "@/lib/admin";
import { useConfirm } from "./confirm";
import { Choice, Notice } from "./parts";

export type Member = { user_id: string; name: string | null; email: string; role: Role };
const roles: Record<Role, string> = { super_admin: "Super administrateur", admin: "Administrateur", academic: "Responsable académique", instructor: "Formateur" };

export function Team({ members }: { members: Member[] }) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if ((await run(() => addMember(readForm(form)), "Ajouté. La personne trouve son espace en haut de sa page étudiant.")).ok) form.reset();
  }
  async function remove(m: Member) {
    const text = <p>{m.role === "instructor" ? "Cette personne ne pourra plus modifier ses cours. Les cours restent en place." : "Cette personne n'aura plus accès à l'administration."} Son compte étudiant reste ouvert.</p>;
    if (await confirm({ title: `Retirer ${m.name || m.email} ?`, text, action: "Retirer" })) run(() => removeMember(m.user_id, m.role), "Retiré.");
  }
  return (
    <>
      {dialog}
      <form onSubmit={add} className="flex flex-col gap-5 bg-soft p-5 sm:p-8">
        <h2 className="text-2xl">Ajouter une personne</h2>
        <Field label="E-mail de son compte Ayiti Digital" name="email" type="email" required hint="Elle doit d'abord s'inscrire sur le site, comme un étudiant." />
        <Choice label="Rôle" name="role" options={[["instructor", "Formateur : écrit ses cours, voit ses étudiants, corrige ses devoirs"], ["academic", "Responsable académique : toutes les formations et tous les étudiants"], ["admin", "Administrateur : tout, sauf l'équipe"]]} />
        <button disabled={busy} className="btn self-start">Ajouter</button>
        <Notice message={message} />
      </form>
      <ul className="mt-10 flex flex-col gap-2">
        {members.map((m) => (
          <li key={m.user_id + m.role} className="flex flex-wrap items-center justify-between gap-x-6 bg-soft px-5 py-4">
            <span className="min-w-0 [overflow-wrap:anywhere]"><strong className="block text-xl">{m.name || "Sans nom"}</strong><span className="text-body">{roles[m.role]}, {m.email}</span></span>
            {m.role !== "super_admin" && <button type="button" disabled={busy} onClick={() => remove(m)} className="link min-h-11 cursor-pointer">Retirer</button>}
          </li>
        ))}
      </ul>
    </>
  );
}
