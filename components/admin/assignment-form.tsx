"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/forms/field";
import { readForm, useAdmin } from "@/hooks/use-admin";
import { deleteAssignment, homeworkAddress, saveAssignment } from "@/lib/actions/homework";
import { dueValue, HOMEWORK_FILES } from "@/lib/homework";
import { useConfirm } from "./confirm";
import { FileInput } from "./file-input";
import { Area, Choice, Notice } from "./parts";

type Props = { id: string; title: string; instructions: string; file: string; due: string | null; required: boolean; back: string; received: number; kind: string; graded: boolean };

export function AssignmentForm({ id, title, instructions, due, required, back, received, kind, graded, ...saved }: Props) {
  const router = useRouter();
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  const [file, setFile] = useState(saved.file);

  async function remove() {
    const text = <p>{received ? `Le devoir et les ${received} travaux reçus seront effacés pour toujours.` : "Le devoir sera effacé pour toujours."}</p>;
    if (await confirm({ title: `Supprimer « ${title} » ?`, text, action: "Supprimer" }) && (await run(() => deleteAssignment(id), "")).ok) router.push(back);
  }
  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); const form = readForm(e.currentTarget); run(() => saveAssignment(id, { ...form, file })); }}>
      {dialog}
      <Field label="Nom" name="title" defaultValue={title} required maxLength={140} />
      <Area label="Ce que l'étudiant doit faire" name="instructions" defaultValue={instructions} rows={6} maxLength={20000} hint="Les étudiants voient le devoir quand ce texte est écrit ou qu'un fichier est joint." />
      {file
        ? <p className="flex flex-wrap items-center gap-x-4">Un fichier est joint.<button type="button" onClick={() => setFile("")} className="link min-h-11 cursor-pointer">Retirer</button></p>
        : <FileInput address={(sent) => homeworkAddress(id, sent.name, true)} label="Joindre un fichier" accept={HOMEWORK_FILES} onSent={setFile} />}
      <div className="max-w-xs"><Field label="À rendre avant la fin du" name="due" type="date" defaultValue={dueValue(due)} hint="Facultatif. Un travail en retard est accepté et signalé." /></div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium"><input type="checkbox" name="required" defaultChecked={required} className="size-5 shrink-0 accent-brand" />Obligatoire : il doit être accepté avant l&apos;examen ou le certificat</label>
      {graded && <div className="max-w-md"><Choice label="Compte dans la note finale comme" name="kind" defaultValue={kind} options={[["exercise", "Exercice pratique"], ["project", "Projet final"]]} /></div>}
      <div className="flex flex-wrap items-center gap-3"><button disabled={busy} className="btn">Enregistrer</button><button type="button" disabled={busy} onClick={remove} className="link min-h-11 cursor-pointer px-3">Supprimer</button></div>
      <Notice message={message} />
    </form>
  );
}
