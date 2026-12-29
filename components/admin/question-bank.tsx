"use client";

import { type FormEvent, useState } from "react";
import { useAdmin } from "@/hooks/use-admin";
import { deleteQuestion, importQuestions, saveQuestion } from "@/lib/actions/admin";
import { useConfirm } from "./confirm";
import { Area, Notice } from "./parts";

export type BankQuestion = { id: string; question: string; options: string[]; correct_index: number };
const example = "Que veut dire HTML ?\n- Un langage de calcul\n* Un langage pour écrire des pages web\n- Une marque d'ordinateur\n\nQuelle balise fait un lien ?\n* a\n- p\n- img";

/** Réserve de questions de l'examen : écrire, coller, corriger, supprimer. */
export function QuestionBank({ course, questions }: { course: string; questions: BankQuestion[] }) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  const [open, setOpen] = useState<string>();
  const [pasting, setPasting] = useState(false);

  async function paste(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("questions"));
    if ((await run(() => importQuestions(course, text), "Questions ajoutées.")).ok) setPasting(false);
  }
  const save = (id: string | null) => async (question: string, options: string[], answer: number) => {
    if ((await run(() => saveQuestion(course, id, { question, options, answer }))).ok) setOpen(undefined);
  };
  return (
    <div>
      {dialog}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => { setOpen("new"); setPasting(false); }} className="btn">Écrire une question</button>
        <button type="button" onClick={() => { setPasting(!pasting); setOpen(undefined); }} className="btn-line">Coller plusieurs questions</button>
      </div>
      <div className="mt-4"><Notice message={message} /></div>
      {pasting && (
        <form onSubmit={paste} className="mt-2 flex flex-col items-start gap-4 bg-soft p-5 sm:p-8">
          <div className="w-full"><Area label="Vos questions" name="questions" rows={12} required placeholder={example} hint="Une ligne vide entre deux questions. Mettez « * » devant la bonne réponse et « - » devant les autres." /></div>
          <button disabled={busy} className="btn">Ajouter</button>
        </form>
      )}
      {open === "new" && <QuestionForm busy={busy} onSave={save(null)} onClose={() => setOpen(undefined)} />}
      <ol className="mt-4 flex flex-col gap-2">
        {questions.map((q, i) => open === q.id
          ? <li key={q.id}><QuestionForm busy={busy} initial={q} onSave={save(q.id)} onClose={() => setOpen(undefined)} /></li>
          : (
            <li key={q.id} className="flex flex-wrap items-center justify-between gap-x-6 bg-soft px-5 py-4">
              <span className="min-w-0 flex-1 basis-72"><strong>{i + 1}. {q.question}</strong><span className="block text-body">{q.options[q.correct_index]}</span></span>
              <span className="flex gap-5">
                <button type="button" onClick={() => setOpen(q.id)} className="link min-h-11 cursor-pointer">Modifier</button>
                <button type="button" disabled={busy} className="link min-h-11 cursor-pointer" onClick={async () => {
                  if (await confirm({ title: "Supprimer cette question ?", text: <p>{q.question}</p>, action: "Supprimer" })) run(() => deleteQuestion(q.id), "Supprimée.");
                }}>Supprimer</button>
              </span>
            </li>
          ))}
      </ol>
    </div>
  );
}

function QuestionForm({ initial, busy, onSave, onClose }: { initial?: BankQuestion; busy: boolean; onSave: (question: string, options: string[], answer: number) => void; onClose: () => void }) {
  const [options, setOptions] = useState(initial?.options ?? ["", "", "", ""]);
  const [answer, setAnswer] = useState(initial?.correct_index ?? 0);
  return (
    <form className="flex flex-col gap-4 bg-soft p-5 sm:p-8" onSubmit={(e) => { e.preventDefault(); onSave(String(new FormData(e.currentTarget).get("question")), options, answer); }}>
      <Area label="Question" name="question" defaultValue={initial?.question} rows={2} maxLength={500} required autoFocus />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-medium">Réponses : cochez la bonne</legend>
        {options.map((option, i) => (
          <div key={i} className="flex items-center gap-3">
            <input type="radio" name="answer" aria-label={`La réponse ${i + 1} est la bonne`} checked={answer === i} onChange={() => setAnswer(i)} className="size-6 shrink-0 accent-brand" />
            <input value={option} maxLength={200} aria-label={`Réponse ${i + 1}`} onChange={(e) => setOptions(options.map((o, n) => (n === i ? e.target.value : o)))} className="field" />
          </div>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} className="btn">Enregistrer</button><button type="button" onClick={onClose} className="btn-line">Fermer</button>
        {options.length < 6 && <button type="button" onClick={() => setOptions([...options, ""])} className="link min-h-11 cursor-pointer px-2">Ajouter une réponse</button>}
      </div>
    </form>
  );
}
