"use client";

import type { FormEvent } from "react";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { answerQuestion } from "@/lib/actions/questions";
import { Area, Notice } from "./parts";

export function AnswerForm({ id, answer, shared }: { id: string; answer: string; shared: boolean }) {
  const { busy, message, run } = useAdmin();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = readForm(e.currentTarget);
    run(() => answerQuestion(id, form), "Réponse envoyée. L'étudiant la verra dans son espace.");
  }
  return (
    <form onSubmit={submit} className="mt-6 flex flex-col items-start gap-4 [&>label]:w-full">
      <Area label="Votre réponse" name="answer" defaultValue={answer} required maxLength={5000} />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium"><input type="checkbox" name="shared" defaultChecked={shared} className="size-5 shrink-0 accent-brand" />Montrer à tous les étudiants de la formation, sans le nom</label>
      <button disabled={busy} className="btn">{answer ? "Enregistrer" : "Répondre"}</button>
      <Notice message={message} />
    </form>
  );
}
