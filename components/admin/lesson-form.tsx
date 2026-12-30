"use client";

import { type FormEvent, useState } from "react";
import { Field } from "@/components/forms/field";
import { useAdmin } from "@/hooks/use-admin";
import { saveLesson, uploadAddress } from "@/lib/actions/admin";
import type { Quiz } from "@/lib/types";
import { FileInput } from "./file-input";
import { Area, Notice } from "./parts";

type Props = { id: string; title: string; body: string; video: string; pdf: string; quiz: Quiz[] };
const blank: Quiz = { question: "", options: ["", "", ""], answer: 0, explanation: "" };

export function LessonForm({ id, title, body, ...saved }: Props) {
  const { busy, message, run } = useAdmin();
  const [video, setVideo] = useState(saved.video);
  const [pdf, setPdf] = useState(saved.pdf);
  const [quiz, setQuiz] = useState(saved.quiz);
  const address = (sent: File) => uploadAddress(id, sent.type);
  const uploaded = video.startsWith(`${id}/`);
  const change = (index: number, values: Partial<Quiz>) => setQuiz((now) => now.map((q, i) => (i === index ? { ...q, ...values } : q)));

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(() => saveLesson(id, { title: String(form.get("title")), body: String(form.get("body")), video, pdf, quiz }));
  }
  const file = (name: string, remove: () => void) => (
    <p className="flex flex-wrap items-center gap-x-4">{name}<button type="button" onClick={remove} className="link min-h-11 cursor-pointer">Retirer</button></p>
  );
  return (
    <form onSubmit={submit} className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <Field label="Titre" name="title" defaultValue={title} required maxLength={140} />
        <Area label="Texte de la leçon" name="body" defaultValue={body} rows={12} maxLength={50000} hint="Laissez une ligne vide entre deux paragraphes. Au début d'une ligne : « # » fait un titre, « - » une liste, « > » un texte à copier, « ! » à retenir, « ? » une question et « = » sa réponse cachée. Mettez le code entre deux lignes « ``` ». **mot** met en gras." />
      </div>

      <section className="flex flex-col items-start gap-4">
        <h2 className="text-2xl">Vidéo</h2>
        {uploaded ? file("Une vidéo est jointe.", () => setVideo("")) : (
          <>
            <div className="w-full"><Field label="Lien YouTube" type="url" value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://youtu.be/…" hint="Conseillé : la vidéo s'adapte à la connexion de l'étudiant. Une vidéo « non répertoriée » marche aussi." /></div>
            <FileInput address={address} label="Ou envoyer une vidéo MP4" accept="video/mp4,video/webm" onSent={setVideo} />
          </>
        )}
      </section>

      <section className="flex flex-col items-start gap-4">
        <h2 className="text-2xl">PDF</h2>
        {pdf ? file("Un PDF est joint.", () => setPdf("")) : <FileInput address={address} label="Envoyer un PDF" accept="application/pdf" onSent={setPdf} />}
      </section>

      <section className="flex flex-col items-start gap-4">
        <h2 className="text-2xl">Exercice</h2>
        <p className="text-body">L&apos;étudiant doit trouver toutes les bonnes réponses pour finir la leçon.</p>
        {quiz.map((q, i) => (
          <fieldset key={i} className="flex w-full flex-col gap-4 bg-soft p-5 sm:p-8">
            <legend className="float-left font-bold">Question {i + 1}</legend>
            <Field label="Question" value={q.question} maxLength={300} onChange={(e) => change(i, { question: e.target.value })} />
            <div className="flex flex-col gap-2">
              <p className="font-medium">Réponses : cochez la bonne</p>
              {q.options.map((option, k) => (
                <div key={k} className="flex items-center gap-3">
                  <input type="radio" name={`answer-${i}`} aria-label={`La réponse ${k + 1} est la bonne`} checked={q.answer === k} onChange={() => change(i, { answer: k })} className="size-6 shrink-0 accent-brand" />
                  <input value={option} maxLength={200} aria-label={`Réponse ${k + 1}`} onChange={(e) => change(i, { options: q.options.map((o, n) => (n === k ? e.target.value : o)) })} className="field" />
                </div>
              ))}
            </div>
            <Field label="Explication, montrée après la bonne réponse" value={q.explanation} maxLength={500} onChange={(e) => change(i, { explanation: e.target.value })} />
            <div className="flex flex-wrap gap-x-6">
              {q.options.length < 6 && <button type="button" onClick={() => change(i, { options: [...q.options, ""] })} className="link min-h-11 cursor-pointer">Ajouter une réponse</button>}
              <button type="button" onClick={() => setQuiz(quiz.filter((_, n) => n !== i))} className="link min-h-11 cursor-pointer">Retirer cette question</button>
            </div>
          </fieldset>
        ))}
        {quiz.length < 20 && <button type="button" onClick={() => setQuiz([...quiz, blank])} className="btn-line">Ajouter une question</button>}
      </section>

      <div className="flex flex-col items-start gap-3"><button disabled={busy} className="btn min-h-14 text-lg">Enregistrer la leçon</button><Notice message={message} /></div>
    </form>
  );
}
