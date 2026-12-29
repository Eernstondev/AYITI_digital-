"use client";

import type { FormEvent } from "react";
import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { gradeSubmission } from "@/lib/actions/homework";
import { Area, Notice } from "./parts";

export function GradeForm({ id, status, grade, feedback }: { id: string; status: string; grade: number | null; feedback: string }) {
  const { busy, message, run } = useAdmin();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const accept = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "accept";
    const form = readForm(e.currentTarget);
    run(() => gradeSubmission(id, accept, form), accept ? "Travail accepté." : "L'étudiant peut le refaire.");
  }
  return (
    <form onSubmit={submit} className="mt-7 flex flex-col gap-4">
      <Area label="Votre réponse à l'étudiant" name="feedback" defaultValue={feedback} maxLength={5000} />
      <div className="w-40"><Field label="Note sur 100" name="grade" type="number" inputMode="numeric" min={0} max={100} defaultValue={grade ?? ""} hint="Facultatif." /></div>
      <div className="flex flex-wrap gap-3">
        <button name="answer" value="accept" disabled={busy} className="btn">{status === "accepted" ? "Enregistrer" : "Accepter"}</button>
        <button name="answer" value="redo" disabled={busy} className="btn-line">À refaire</button>
      </div>
      <Notice message={message} />
    </form>
  );
}
