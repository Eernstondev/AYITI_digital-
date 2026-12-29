"use client";

import { useState } from "react";
import { Field } from "@/components/forms/field";
import { NEW_INSTRUCTOR } from "@/lib/course-file";
import { Choice } from "./parts";

/** Formateur d'une formation : aucun, une personne de la liste, ou un nom écrit à la main. */
export function InstructorField({ current, instructors }: { current: string | null; instructors: string[][] }) {
  const [choice, setChoice] = useState(current ?? "");
  return (
    <div className="flex flex-col gap-3">
      <Choice label="Formateur" name="instructor" value={choice} onChange={(e) => setChoice(e.target.value)} options={[["", "Aucun formateur affiché"], ...instructors, [NEW_INSTRUCTOR, "Écrire un nom…"]]} />
      {choice === NEW_INSTRUCTOR && <Field label="Nom du formateur" name="instructorName" required minLength={2} maxLength={120} autoFocus hint="Ce nom s'affiche sur le site. Pour lui donner un accès, ajoutez son compte dans Équipe." />}
    </div>
  );
}
