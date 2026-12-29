"use client";

import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { saveExam } from "@/lib/actions/admin";
import { Notice } from "./parts";

const modes = [
  { value: "normal", name: "Normal", text: "Chronomètre et anti-triche. Les sorties de la page sont comptées et montrées dans les résultats." },
  { value: "strict", name: "Surveillé", text: "Tout le mode normal, en plein écran sur ordinateur. À la troisième sortie de la page, l'examen s'arrête et il est raté." },
];

export function ExamSettings({ course, count, minutes, pass, strict }: { course: string; count: number; minutes: number; pass: number; strict: boolean }) {
  const { busy, message, run } = useAdmin();
  return (
    <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); const form = readForm(e.currentTarget); run(() => saveExam(course, form)); }}>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-3 font-medium">Mode de l&apos;examen</legend>
        {modes.map((mode) => (
          <label key={mode.value} className="group flex cursor-pointer gap-4 bg-soft p-5 transition-colors has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-brand">
            <input type="radio" name="mode" value={mode.value} defaultChecked={(mode.value === "strict") === strict} className="mt-1 size-5 shrink-0 accent-brand outline-none" />
            <span><strong className="block text-2xl tracking-[-0.03em]">{mode.name}</strong><span className="mt-1 block">{mode.text}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Questions posées" name="count" type="number" inputMode="numeric" min={5} max={100} defaultValue={count} hint="Tirées au hasard dans la réserve." required />
        <Field label="Durée en minutes" name="minutes" type="number" inputMode="numeric" min={5} max={180} defaultValue={minutes} required />
        <Field label="Note pour réussir, en %" name="pass" type="number" inputMode="numeric" min={1} max={100} defaultValue={pass} required />
      </div>
      <button disabled={busy} className="btn self-start">Enregistrer</button>
      <Notice message={message} />
    </form>
  );
}
