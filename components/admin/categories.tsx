"use client";

import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { addCategory, deleteCategory, saveCategory } from "@/lib/actions/admin";
import type { Category } from "@/lib/types";
import { useConfirm } from "./confirm";
import { Notice } from "./parts";

export function Categories({ items }: { items: (Category & { id: string })[] }) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  const fields = (name?: Category["name"]) => (
    <div className="grid gap-3 sm:grid-cols-3">
      <Field label="Français" name="fr" defaultValue={name?.fr} required maxLength={60} />
      <Field label="Créole" name="ht" defaultValue={name?.ht} maxLength={60} />
      <Field label="Anglais" name="en" defaultValue={name?.en} maxLength={60} />
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      <Notice message={message} />
      {dialog}
      {items.map(({ id, name }) => (
        <form key={id} className="flex flex-col gap-4 bg-soft p-5" onSubmit={(e) => { e.preventDefault(); const form = readForm(e.currentTarget); run(() => saveCategory(id, form)); }}>
          {fields(name)}
          <div className="flex gap-6">
            <button disabled={busy} className="link min-h-11 cursor-pointer">Enregistrer</button>
            <button type="button" disabled={busy} onClick={async () => { if (await confirm({ title: `Supprimer « ${name.fr} » ?`, text: <p>Une catégorie qui contient encore des formations ne sera pas supprimée.</p>, action: "Supprimer" })) run(() => deleteCategory(id), "Supprimée."); }} className="link min-h-11 cursor-pointer">Supprimer</button>
          </div>
        </form>
      ))}
      <form className="mt-8 flex flex-col items-start gap-5" onSubmit={async (e) => {
        e.preventDefault();
        const element = e.currentTarget;
        const form = readForm(element);
        if ((await run(() => addCategory(form), "Ajoutée.")).ok) element.reset();
      }}>
        <h2 className="text-2xl">Nouvelle catégorie</h2>
        <div className="w-full">{fields()}</div>
        <button disabled={busy} className="btn">Ajouter</button>
      </form>
    </div>
  );
}
