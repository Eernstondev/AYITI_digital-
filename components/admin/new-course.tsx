"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { createCourse } from "@/lib/actions/admin";
import { Choice, Notice } from "./parts";

export function NewCourse({ base, categories }: { base: string; categories: string[][] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { busy, message, run } = useAdmin();
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn">Ajouter une formation</button>;
  return (
    <form className="flex w-full flex-col gap-4 bg-soft p-5 sm:p-8" onSubmit={async (e) => {
      e.preventDefault();
      const form = readForm(e.currentTarget);
      const result = await run(() => createCourse(form), "");
      if (result.ok) router.push(`${base}/formations/${result.id}`);
    }}>
      <Field label="Nom de la formation" name="title" required minLength={3} maxLength={140} autoFocus />
      <Choice label="Catégorie" name="category" options={categories} />
      <div className="flex flex-wrap gap-3"><button disabled={busy} className="btn">Créer</button><button type="button" onClick={() => setOpen(false)} className="btn-line">Annuler</button></div>
      <Notice message={message} />
    </form>
  );
}
