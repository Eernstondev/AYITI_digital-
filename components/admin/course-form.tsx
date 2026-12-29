"use client";

import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { saveCourse, saveMyCourse } from "@/lib/actions/admin";
import { InstructorField } from "./instructor-field";
import { Area, Choice, Notice } from "./parts";

export type EditableCourse = {
  id: string; slug: string; title: string; summary: string; description: string; objectives: string[]; skills: string[]; prerequisites: string;
  level: string; language: string; hours: number; price_htg: number; is_popular: boolean; is_published: boolean; certification: string; category_id: string; instructor_id: string | null;
};

/** `categories` et `instructors` : seulement pour l'administration, qui règle aussi le prix et le certificat. */
export function CourseForm({ course, categories, instructors = [] }: { course: EditableCourse; categories?: string[][]; instructors?: string[][] }) {
  const { busy, message, run } = useAdmin();
  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); const form = readForm(e.currentTarget); run(() => (categories ? saveCourse : saveMyCourse)(course.id, form)); }}>
      <Field label="Nom" name="title" defaultValue={course.title} required minLength={3} maxLength={140} />
      <div className="grid gap-5 sm:grid-cols-2">
        {categories && <Field label="Prix en gourdes" name="price" type="number" min={0} step={1} inputMode="numeric" defaultValue={course.price_htg} hint="0 = gratuit." required />}
        <Field label="Durée en heures" name="hours" type="number" min={0} step={0.5} inputMode="decimal" defaultValue={course.hours} required />
        {categories && <Choice label="Catégorie" name="category" defaultValue={course.category_id} options={categories} />}
        {categories && <InstructorField key={course.instructor_id} current={course.instructor_id} instructors={instructors} />}
        <Choice label="Niveau" name="level" defaultValue={course.level} options={[["beginner", "Débutant"], ["intermediate", "Intermédiaire"], ["advanced", "Avancé"]]} />
        <Choice label="Langue du cours" name="language" defaultValue={course.language} options={[["fr", "Français"], ["ht", "Créole haïtien"], ["en", "Anglais"]]} />
        {categories && <Choice label="Certificat" name="certification" defaultValue={course.certification} options={[["progress", "Quand toutes les leçons sont finies"], ["exam", "Après un examen"]]} />}
      </div>
      <Area label="Résumé" name="summary" defaultValue={course.summary} maxLength={300} rows={2} hint="Une phrase. Elle sert aussi à la recherche." />
      <Area label="Présentation" name="description" defaultValue={course.description} maxLength={2000} />
      <Area label="Objectifs" name="objectives" defaultValue={course.objectives.join("\n")} hint="Un objectif par ligne." />
      <Area label="Compétences acquises" name="skills" defaultValue={course.skills.join("\n")} hint="Une compétence par ligne." />
      <Area label="Prérequis" name="prerequisites" defaultValue={course.prerequisites} maxLength={500} rows={2} />
      {categories && <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium"><input type="checkbox" name="popular" defaultChecked={course.is_popular} className="size-5 accent-brand" />Montrer en premier dans la liste</label>}
      <button disabled={busy} className="btn self-start">Enregistrer</button>
      <Notice message={message} />
    </form>
  );
}
